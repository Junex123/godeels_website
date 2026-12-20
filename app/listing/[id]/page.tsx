"use client";
import { useEffect,useMemo, useState } from "react";
import { fetchListingById } from "@/lib/supabase-listings";
import ListingImageCarousel from "@/components/listings/ListingImageCarousel";

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { mockListings } from "@/data/mockListings";
import ListingDetailsActions from "@/components/listings/ListingDetailsActions";
import MapView from "@/components/map/MapView";
import NearbyPlaces, {
  Place,
  PlacesResponse,
} from "@/components/map/NearbyPlaces";
import { useLanguage } from "@/components/context/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";

type T = (key: TranslationKey, vars?: Record<string, string | number>) => string;

function getAmenityScore(listing: (typeof mockListings)[number]) {
  return (
    listing.nearbyPlaces.groceries +
    listing.nearbyPlaces.gyms +
    listing.nearbyPlaces.restaurants +
    listing.nearbyPlaces.transit +
    listing.nearbyPlaces.hospitals
  );
}

function getLivabilitySummary(listing: (typeof mockListings)[number], t: T) {
  const amenityScore = getAmenityScore(listing);
  if (amenityScore >= 15) return t("listing.excellentConvenience");
  if (amenityScore >= 8) return t("listing.strongAccess");
  return t("listing.moderateAccess");
}

function getTransitSummary(listing: (typeof mockListings)[number], t: T) {
  if (listing.nearbyPlaces.transit >= 2) return t("listing.veryTransitFriendly");
  if (listing.nearbyPlaces.transit >= 1) return t("listing.transitAvailable");
  return t("listing.limitedTransit");
}

function getListingReasons(listing: (typeof mockListings)[number], t: T) {
  const reasons: string[] = [];

  if (listing.verified) reasons.push(t("listing.reasonVerified"));
  if (listing.priceInsight === "underpriced") reasons.push(t("listing.reasonUnderpriced"));
  if (listing.bedrooms >= 1) reasons.push(t("listing.reasonBedroom"));
  if (listing.bathrooms >= 1) reasons.push(t("listing.reasonBathroom"));
  if (listing.nearbyPlaces.transit > 0) reasons.push(t("listing.reasonTransit"));
  if (listing.nearbyPlaces.groceries > 0) reasons.push(t("listing.reasonGroceries"));

  return reasons;
}

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [placesData, setPlacesData] = useState<PlacesResponse | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");

  // Holds either a real Supabase listings row or a mock listing patched to
  // look like one (see the fallback below) — the two shapes overlap but
  // aren't identical, so a precise union isn't worth it for this one spot.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [databaseListing, setDatabaseListing] = useState<any | null>(null);
const [loading, setLoading] = useState(true);

useEffect(() => {
  async function loadListing() {
    const result = await fetchListingById(params.id);
    if (result) {
      setDatabaseListing(result);
    } else {
      const mock = mockListings.find((l) => l.id === params.id);
      setDatabaseListing(
        mock
          ? {
              ...mock,
              ai_match_score: mock.aiMatchScore,
              price_insight: mock.priceInsight,
              latitude: mock.coordinates.lat,
              longitude: mock.coordinates.lng,
            }
          : null
      );
    }
    setLoading(false);
  }

  loadListing();
}, [params.id]);

  const allNearbyPlaces: Place[] = useMemo(() => {
    if (!placesData?.placesByCategory) return [];
    return Object.values(placesData.placesByCategory).flat();
  }, [placesData]);

if (loading) {
  return (
    <main className="min-h-screen px-6 py-12 text-white">
      {t("listing.loading")}
    </main>
  );
}

if (!databaseListing) {
  notFound();
}
const listing = {
  id: databaseListing.id,
  title: databaseListing.title,
  price: databaseListing.price,
  city: databaseListing.city,
  neighborhood: databaseListing.neighborhood,
  bedrooms: databaseListing.bedrooms,
  bathrooms: databaseListing.bathrooms,
  sqft: databaseListing.sqft,
  image: databaseListing.image,
  images: databaseListing.images,
  source: databaseListing.source,
  verified: databaseListing.verified,
  aiMatchScore: databaseListing.ai_match_score ?? 90,
  priceInsight: databaseListing.price_insight ?? "fair",
  coordinates: {
    lat: databaseListing.latitude ?? 45.5017,
    lng: databaseListing.longitude ?? -73.5673,
  },
  nearbyPlaces: {
    groceries: 2,
    gyms: 2,
    transit: 1,
    restaurants: 5,
    hospitals: 1,
  },
};

  const aiReasons = getListingReasons(listing, t);
  const amenityScore = getAmenityScore(listing);
  const livabilitySummary = getLivabilitySummary(listing, t);
  const transitSummary = getTransitSummary(listing, t);

  const priceInsightKey =
    listing.priceInsight === "underpriced"
      ? "listing.underpriced"
      : listing.priceInsight === "overpriced"
        ? "listing.overpriced"
        : "listing.fair";

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto mb-6 max-w-6xl">
        <Link
          href="/search"
          className="inline-flex rounded-full border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-400/30 hover:text-white"
        >
          {t("listing.backToSearch")}
        </Link>
      </div>

      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
  <ListingImageCarousel
    images={listing.images && listing.images.length > 0 ? listing.images : [listing.image]}
    title={listing.title}
  />
</div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-cyan-300">{listing.source}</p>
                <h1 className="mt-2 text-3xl font-bold">{listing.title}</h1>
                <p className="mt-2 text-slate-400">
                  {listing.neighborhood}, {listing.city}
                </p>
              </div>

              <div className="text-right">
                <p className="text-3xl font-bold text-gradient">${listing.price}/mo</p>
                <p className="mt-1 text-sm text-emerald-300">
                  {t("listing.aiMatch", { score: listing.aiMatchScore })}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <span className="rounded-full bg-white/10 px-4 py-2">
                {listing.bedrooms} {t("card.bed")}
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                {listing.bathrooms} {t("card.bath")}
              </span>
              <span className="rounded-full bg-white/10 px-4 py-2">
                {listing.sqft} {t("card.sqft")}
              </span>
              <span className="rounded-full bg-emerald-400/10 px-4 py-2 text-emerald-300">
                {t(priceInsightKey)}
              </span>
              <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-cyan-300">
                {listing.verified ? t("listing.verified") : t("listing.verificationPending")}
              </span>
            </div>

            {aiReasons.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {aiReasons.map((reason) => (
                  <span
                    key={reason}
                    className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300"
                  >
                    {reason}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6">
              <ListingDetailsActions
  listingId={listing.id}
  listingTitle={listing.title}
/>
            </div>

            <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6">
              <h2 className="text-xl font-semibold">{t("listing.propertyOverview")}</h2>
              <p className="mt-4 text-slate-300">
                {t("listing.propertyOverviewText")}
              </p>
            </div>

            <div className="glow-border relative mt-6 overflow-hidden rounded-3xl border border-emerald-400/20 bg-emerald-400/5 backdrop-blur-xl p-6">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-emerald-300">
                <span aria-hidden="true">✨</span> {t("listing.aiInsightTitle")}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.priceSignal")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {listing.priceInsight === "underpriced"
                      ? t("listing.valueOpportunity")
                      : listing.priceInsight === "fair"
                      ? t("listing.fairMarketFit")
                      : t("listing.aboveMarket")}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.trustSignal")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {listing.verified
                      ? t("listing.verifiedConfidence")
                      : t("listing.verificationPendingText")}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.lifestyle")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {livabilitySummary}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.transit")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {transitSummary}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.amenityScore")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {amenityScore}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.livability")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {livabilitySummary}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/5 bg-black/30 backdrop-blur-xl p-4 transition hover:border-cyan-400/20">
                  <p className="text-sm text-slate-400">{t("listing.commute")}</p>
                  <p className="mt-1 font-semibold text-white">
                    {transitSummary}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <MapView
            lat={listing.coordinates.lat}
            lng={listing.coordinates.lng}
            nearbyPlaces={allNearbyPlaces}
            selectedCategory={selectedCategory}
          />
        </div>

        <NearbyPlaces
          lat={listing.coordinates.lat}
          lng={listing.coordinates.lng}
          onPlacesLoaded={setPlacesData}
          onCategoryChange={setSelectedCategory}
        />
      </div>
    </main>
  );
}
