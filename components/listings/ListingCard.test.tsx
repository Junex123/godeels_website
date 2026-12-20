import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ListingCard from "./ListingCard";
import { SavedListingsProvider } from "@/components/context/SavedListingsContext";
import { CompareListingsProvider } from "@/components/context/CompareListingsContext";
import { LanguageProvider } from "@/components/context/LanguageContext";
import { Listing } from "@/types/listing";

const listing: Listing = {
  id: "1",
  title: "Modern 1BR in Downtown",
  price: 1480,
  city: "Montreal",
  neighborhood: "Downtown",
  bedrooms: 1,
  bathrooms: 1,
  sqft: 620,
  image: "https://example.com/photo.jpg",
  source: "Rentals.ca",
  verified: true,
  aiMatchScore: 96,
  priceInsight: "underpriced",
  coordinates: { lat: 45.5017, lng: -73.5673 },
  nearbyPlaces: { groceries: 2, gyms: 3, transit: 1, restaurants: 12, hospitals: 1 },
};

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <LanguageProvider>
      <SavedListingsProvider>
        <CompareListingsProvider>{ui}</CompareListingsProvider>
      </SavedListingsProvider>
    </LanguageProvider>
  );
}

describe("ListingCard", () => {
  it("renders the listing's title, price, and match score", () => {
    renderWithProviders(<ListingCard listing={listing} />);

    expect(screen.getByText("Modern 1BR in Downtown")).toBeInTheDocument();
    expect(screen.getByText("$1480/mo")).toBeInTheDocument();
    expect(screen.getByText("96% match")).toBeInTheDocument();
  });

  it("shows the Save and Compare action buttons", () => {
    renderWithProviders(<ListingCard listing={listing} />);

    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Compare" })).toBeInTheDocument();
  });
});
