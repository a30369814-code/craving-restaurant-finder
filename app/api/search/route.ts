import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { searchNearbyRestaurants } from "@/lib/places";
import { parseMealQuery, scoreRelevance } from "@/lib/mealMatch";
import { distanceMeters, estimateEtaMinutes } from "@/lib/geo";
import { createClient } from "@/lib/supabase/server";

const searchSchema = z.object({
  query: z.string().min(1).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  radiusMeters: z.number().min(500).max(20000).optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { query, latitude, longitude, radiusMeters = 5000 } = parsed.data;

  // 1. AI/keyword-normalize the free-text craving into a structured query.
  const parsedQuery = await parseMealQuery(query);

  // 2. Pull candidate restaurants from OpenStreetMap (temporary no-key provider).
  let places;
  try {
    places = await searchNearbyRestaurants({
      latitude,
      longitude,
      radiusMeters,
      textQuery: parsedQuery.dish,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to reach Places API" }, { status: 502 });
  }

  // 3. Score + sort without requiring a database, so guest search works locally.
  const enriched = places.map((place) => {
      const distance = distanceMeters(latitude, longitude, place.latitude, place.longitude);
      const relevance = scoreRelevance(place, parsedQuery);
      const eta = estimateEtaMinutes(distance, "delivery");

      if (parsedQuery.maxPriceLevel != null && place.priceLevel != null) {
        if (place.priceLevel > parsedQuery.maxPriceLevel) {
          return null; // filtered out by budget constraint
        }
      }

      return {
        id: place.placeId,
        placeId: place.placeId,
        name: place.name,
        address: place.address,
        latitude: place.latitude,
        longitude: place.longitude,
        rating: place.rating,
        priceLevel: place.priceLevel,
        cuisineTags: place.cuisineTags,
        photoUrl: place.photoUrl,
        isOpenNow: place.isOpenNow,
        distanceMeters: distance,
        etaMinutes: eta,
        relevanceScore: Math.round(relevance * 100) / 100,
      };
    });

  const results = enriched
    .filter((r): r is NonNullable<typeof r> => r !== null)
    // Rank by relevance first, distance as tiebreaker within similar relevance bands.
    .sort((a, b) => {
      const relevanceDiff = b.relevanceScore - a.relevanceScore;
      if (Math.abs(relevanceDiff) > 0.1) return relevanceDiff;
      return a.distanceMeters - b.distanceMeters;
    });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    await supabase.from("search_history").insert({
      user_id: user.id,
      query,
      latitude,
      longitude,
    });
  }

  return NextResponse.json({ query: parsedQuery, results });
}
