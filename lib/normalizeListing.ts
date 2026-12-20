import { Listing } from "@/types/listing";
import { Tables } from "@/types/supabase";

export function normalizeListing(listing: Tables<"listings">): Listing {
  return {
    id: listing.id,
    title: listing.title,
    price: listing.price,
    city: listing.city,
    neighborhood: listing.neighborhood,
    bedrooms: listing.bedrooms,
    bathrooms: listing.bathrooms,
    sqft: listing.sqft,
    image: listing.image ?? listing.images?.[0] ?? "",
    images: listing.images ?? undefined,
    source: listing.source ?? "Home-in",
    verified: listing.verified ?? false,
    aiMatchScore: listing.ai_match_score ?? 90,
    aiReasons: [],
    priceInsight:
      (listing.price_insight as Listing["priceInsight"]) ?? "fair",
    coordinates: {
      lat: listing.latitude ?? 45.5017,
      lng: listing.longitude ?? -73.5673,
    },
    nearbyPlaces: {
      groceries: 2,
      gyms: 2,
      transit: 1,
      restaurants: 5,
      hospitals: 1,
    },
  };
}
