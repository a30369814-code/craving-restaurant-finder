export interface RestaurantResult {
  id: string;
  placeId: string;
  name: string;
  address?: string | null;
  latitude: number;
  longitude: number;
  rating?: number | null;
  priceLevel?: number | null;
  cuisineTags: string[];
  photoUrl?: string | null;
  isOpenNow?: boolean | null;
  distanceMeters: number;
  etaMinutes: number;
  relevanceScore: number;
}

export interface SearchResponse {
  query: {
    dish: string;
    cuisine: string;
    keywords: string[];
    maxPriceLevel?: number;
  };
  results: RestaurantResult[];
  searchId?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string | null;
  isAdmin?: boolean;
}
