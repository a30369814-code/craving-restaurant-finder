/**
 * Temporary no-key restaurant provider powered by OpenStreetMap's Overpass API.
 * Google Places can be restored later without changing the search route contract.
 */

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

export interface RawPlace {
  placeId: string;
  name: string;
  address?: string;
  latitude: number;
  longitude: number;
  rating?: number;
  priceLevel?: number;
  cuisineTags: string[];
  photoUrl?: string;
  isOpenNow?: boolean;
  phone?: string;
  website?: string;
}

type OsmElement = {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

function buildAddress(tags: Record<string, string>): string | undefined {
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const parts = [street, tags["addr:district"], tags["addr:city"]].filter(Boolean);
  return parts.length ? parts.join(", ") : undefined;
}

function cuisineTags(tags: Record<string, string>): string[] {
  return (tags.cuisine || "")
    .split(/[;,]/)
    .map((tag) => tag.trim().replace(/_/g, " "))
    .filter(Boolean);
}

export async function searchNearbyRestaurants(params: {
  latitude: number;
  longitude: number;
  radiusMeters?: number;
  textQuery?: string;
}): Promise<RawPlace[]> {
  const { latitude, longitude, radiusMeters = 5000, textQuery = "" } = params;
  const safeRadius = Math.min(Math.max(Math.round(radiusMeters), 500), 10000);
  const query = `
    [out:json][timeout:25];
    (
      nwr["amenity"="restaurant"](around:${safeRadius},${latitude},${longitude});
      nwr["amenity"="fast_food"](around:${safeRadius},${latitude},${longitude});
      nwr["amenity"="cafe"](around:${safeRadius},${latitude},${longitude});
    );
    out center tags;
  `;

  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      "User-Agent": "CravingApp/1.0 (local development)",
      Accept: "application/json",
    },
    body: new URLSearchParams({ data: query }),
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`OpenStreetMap restaurant search failed (${response.status}). Please try again.`);
  }

  const data = (await response.json()) as { elements?: OsmElement[] };
  const wanted = textQuery.trim().toLowerCase();

  const places = (data.elements || [])
    .map((element): RawPlace | null => {
      const tags = element.tags || {};
      const lat = element.lat ?? element.center?.lat;
      const lon = element.lon ?? element.center?.lon;
      if (lat == null || lon == null) return null;

      const cuisines = cuisineTags(tags);
      const name = tags.name || tags["name:en"] || tags["name:ar"] || "Unnamed restaurant";
      const searchable = `${name} ${cuisines.join(" ")} ${tags.amenity || ""}`.toLowerCase();

      return {
        placeId: `osm-${element.type}-${element.id}`,
        name,
        address: buildAddress(tags),
        latitude: lat,
        longitude: lon,
        cuisineTags: cuisines.length ? cuisines : [tags.amenity?.replace(/_/g, " ") || "restaurant"],
        phone: tags.phone || tags["contact:phone"],
        website: tags.website || tags["contact:website"],
        // Put likely matches first while still returning nearby options when OSM
        // has incomplete cuisine tags.
        rating: wanted && searchable.includes(wanted) ? 5 : undefined,
      };
    })
    .filter((place): place is RawPlace => place !== null);

  return places
    .sort((a, b) => Number(Boolean(b.rating)) - Number(Boolean(a.rating)))
    .slice(0, 40)
    .map(({ rating: _matchHint, ...place }) => place);
}
