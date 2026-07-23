import Anthropic from "@anthropic-ai/sdk";
import type { RawPlace } from "./places";

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

export interface ParsedQuery {
  dish: string; // normalized dish name, e.g. "shawarma"
  cuisine: string; // normalized cuisine family, e.g. "middle_eastern"
  keywords: string[]; // extra keywords to match against place types/name, e.g. ["wrap","grill","halal"]
  maxPriceLevel?: number; // 0-4, present if user said "cheap"/"budget" etc.
}

/**
 * Turns free text like "cheap spicy shawarma" into a structured query using
 * Claude, so we can match it against Places `types`/name text even though
 * Places has no "sells shawarma" filter. Falls back to a naive parser if no
 * ANTHROPIC_API_KEY is configured, so the app still works without it.
 */
export async function parseMealQuery(rawQuery: string): Promise<ParsedQuery> {
  if (!anthropic) {
    return naiveParse(rawQuery);
  }

  try {
    const msg = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5",
      max_tokens: 300,
      system:
        "You normalize a food craving into JSON only, no prose, no markdown fences. " +
        'Shape: {"dish": string, "cuisine": string, "keywords": string[], "maxPriceLevel": number|null}. ' +
        "dish = the core food item, lowercase, singular (e.g. 'burger', 'shawarma', 'pad thai'). " +
        "cuisine = broad cuisine family, lowercase, snake_case (e.g. 'middle_eastern', 'italian', 'fast_food'). " +
        "keywords = 3-6 short lowercase words useful for matching restaurant names/types (synonyms, related dishes, prep style). " +
        "maxPriceLevel = 0-4 only if the user signaled a budget (cheap=1, budget=1, mid-range=2, fancy/upscale=3-4), else null.",
      messages: [{ role: "user", content: rawQuery }],
    });

    const textBlock = msg.content.find((b) => b.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return {
      dish: parsed.dish || rawQuery.toLowerCase().trim(),
      cuisine: parsed.cuisine || "general",
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
      maxPriceLevel: typeof parsed.maxPriceLevel === "number" ? parsed.maxPriceLevel : undefined,
    };
  } catch (err) {
    console.warn("[mealMatch] AI parse failed, falling back to naive parse:", err);
    return naiveParse(rawQuery);
  }
}

function naiveParse(rawQuery: string): ParsedQuery {
  const q = rawQuery.toLowerCase().trim();
  const cheap = /\b(cheap|budget|affordable)\b/.test(q);
  return {
    dish: q.replace(/\b(cheap|budget|affordable|spicy|fancy)\b/g, "").trim() || q,
    cuisine: "general",
    keywords: q.split(/\s+/).filter(Boolean),
    maxPriceLevel: cheap ? 1 : undefined,
  };
}

/**
 * Scores a Places result (0-1) against the parsed query using simple lexical
 * overlap between the query's dish/cuisine/keywords and the place's name +
 * cuisine tags. This is intentionally cheap (no per-restaurant AI call) so it
 * scales to 20+ results per search; the AI does the heavy lifting once, up
 * front, in parseMealQuery.
 */
export function scoreRelevance(place: RawPlace, parsed: ParsedQuery): number {
  const haystack = `${place.name} ${place.cuisineTags.join(" ")}`.toLowerCase();
  const terms = [parsed.dish, parsed.cuisine.replace(/_/g, " "), ...parsed.keywords]
    .filter(Boolean)
    .map((t) => t.toLowerCase());

  if (terms.length === 0) return 0.5;

  let hits = 0;
  for (const term of terms) {
    if (!term) continue;
    if (haystack.includes(term)) hits += 1;
    else if (term.split(" ").some((w) => w.length > 3 && haystack.includes(w))) hits += 0.5;
  }

  const rawScore = hits / terms.length;
  // Nudge score up slightly for higher-rated places, so a decent-but-imperfect
  // match at a great restaurant can edge out a perfect keyword match at a dud.
  const ratingBoost = place.rating ? (place.rating / 5) * 0.15 : 0;

  return Math.min(1, rawScore * 0.85 + ratingBoost);
}
