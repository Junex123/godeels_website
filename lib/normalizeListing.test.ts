import { describe, expect, it } from "vitest";
import { normalizeListing } from "./normalizeListing";
import { Tables } from "@/types/supabase";

function makeDbListing(
  overrides: Partial<Tables<"listings">> = {}
): Tables<"listings"> {
  return {
    id: "abc-123",
    title: "Sunny 2BR",
    price: 1600,
    city: "Montreal",
    neighborhood: "Plateau",
    bedrooms: 2,
    bathrooms: 1,
    sqft: 750,
    image: "https://example.com/photo.jpg",
    images: ["https://example.com/photo.jpg"],
    source: "Home-in",
    verified: true,
    ai_match_score: 95,
    price_insight: "underpriced",
    latitude: 45.52,
    longitude: -73.58,
    description: null,
    user_id: null,
    created_at: null,
    ...overrides,
  };
}

describe("normalizeListing", () => {
  it("maps DB snake_case fields to the app's camelCase Listing shape", () => {
    const result = normalizeListing(makeDbListing());

    expect(result.aiMatchScore).toBe(95);
    expect(result.priceInsight).toBe("underpriced");
    expect(result.coordinates).toEqual({ lat: 45.52, lng: -73.58 });
  });

  it("falls back to sane defaults when optional fields are null", () => {
    const result = normalizeListing(
      makeDbListing({
        image: null,
        images: ["https://example.com/fallback.jpg"],
        source: null,
        verified: null,
        ai_match_score: null,
        price_insight: null,
        latitude: null,
        longitude: null,
      })
    );

    expect(result.image).toBe("https://example.com/fallback.jpg");
    expect(result.source).toBe("Home-in");
    expect(result.verified).toBe(false);
    expect(result.aiMatchScore).toBe(90);
    expect(result.priceInsight).toBe("fair");
    expect(result.coordinates).toEqual({ lat: 45.5017, lng: -73.5673 });
  });

  it("falls back to an empty string image when neither image nor images exist", () => {
    const result = normalizeListing(makeDbListing({ image: null, images: null }));
    expect(result.image).toBe("");
  });
});
