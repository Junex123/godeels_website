"use client";

import { useEffect, useMemo, useState } from "react";
import ListingCard from "@/components/listings/ListingCard";
import {
  SearchTopBar,
  SearchSidebar,
} from "@/components/filters/SearchFilters";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { Listing } from "@/types/listing";
import { Tables } from "@/types/supabase";
import { useLanguage } from "@/components/context/LanguageContext";
import type { TranslationKey } from "@/lib/i18n/translations";

function calculateMatchScoreAndReasons({
  listing,
  budgetFilter,
  bedroomFilter,
  bathroomFilter,
  verifiedOnly,
  underpricedOnly,
  t,
}: {
  listing: Listing;
  budgetFilter: string;
  bedroomFilter: string;
  bathroomFilter: string;
  verifiedOnly: boolean;
  underpricedOnly: boolean;
  t: (key: TranslationKey) => string;
}) {
  let score = 60;
  const reasons: string[] = [];

  const budgetMatch =
    budgetFilter === "any" ||
    (budgetFilter === "under-1300" && listing.price < 1300) ||
    (budgetFilter === "1300-1700" &&
      listing.price >= 1300 &&
      listing.price <= 1700) ||
    (budgetFilter === "1700-plus" && listing.price > 1700);

  if (budgetMatch) {
    score += 15;
    reasons.push(t("search.budgetMatch"));
  }

  const bedroomMatch =
    bedroomFilter === "any" ||
    (bedroomFilter === "studio" && listing.bedrooms === 0) ||
    (bedroomFilter === "1" && listing.bedrooms === 1) ||
    (bedroomFilter === "2" && listing.bedrooms === 2) ||
    (bedroomFilter === "3+" && listing.bedrooms >= 3);

  if (bedroomMatch) {
    score += 10;
    reasons.push(t("search.bedroomFit"));
  }

  const bathroomMatch =
    bathroomFilter === "any" ||
    (bathroomFilter === "1" && listing.bathrooms === 1) ||
    (bathroomFilter === "2" && listing.bathrooms === 2) ||
    (bathroomFilter === "3+" && listing.bathrooms >= 3);

  if (bathroomMatch) {
    score += 5;
    reasons.push(t("search.bathroomFit"));
  }

  if (listing.verified) {
    score += 5;
    reasons.push(t("listing.reasonVerified"));
  }

  if (listing.priceInsight === "underpriced") {
    score += 5;
    reasons.push(t("listing.reasonUnderpriced"));
  }

  if (verifiedOnly && listing.verified) {
    score += 5;
  }

  if (underpricedOnly && listing.priceInsight === "underpriced") {
    score += 5;
  }

  return {
    score: Math.min(score, 99),
    reasons,
  };
}

export default function SearchPage() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("best-match");
  const [budgetFilter, setBudgetFilter] = useState("any");
  const [bedroomFilter, setBedroomFilter] = useState("any");
  const [bathroomFilter, setBathroomFilter] = useState("any");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [underpricedOnly, setUnderpricedOnly] = useState(false);
  const [databaseListings, setDatabaseListings] = useState<Tables<"listings">[]>([]);

  useEffect(() => {
    async function loadListings() {
      const listings = await fetchListings();
      setDatabaseListings(listings);
    }

    loadListings();
  }, []);

  const filteredListings = useMemo(() => {
    let filtered = databaseListings
      .map(normalizeListing)
      .map((listing) => {
        const ai = calculateMatchScoreAndReasons({
          listing,
          budgetFilter,
          bedroomFilter,
          bathroomFilter,
          verifiedOnly,
          underpricedOnly,
          t,
        });

        return {
          ...listing,
          dynamicMatchScore: ai.score,
          dynamicReasons: ai.reasons,
        };
      })
      .filter((listing) => {
        const query = searchTerm.toLowerCase();

        const matchesSearch =
          listing.title.toLowerCase().includes(query) ||
          listing.city.toLowerCase().includes(query) ||
          listing.neighborhood.toLowerCase().includes(query);

        const matchesBudget =
          budgetFilter === "any" ||
          (budgetFilter === "under-1300" && listing.price < 1300) ||
          (budgetFilter === "1300-1700" &&
            listing.price >= 1300 &&
            listing.price <= 1700) ||
          (budgetFilter === "1700-plus" && listing.price > 1700);

        const matchesBedroom =
          bedroomFilter === "any" ||
          (bedroomFilter === "studio" && listing.bedrooms === 0) ||
          (bedroomFilter === "1" && listing.bedrooms === 1) ||
          (bedroomFilter === "2" && listing.bedrooms === 2) ||
          (bedroomFilter === "3+" && listing.bedrooms >= 3);

        const matchesBathroom =
          bathroomFilter === "any" ||
          (bathroomFilter === "1" && listing.bathrooms === 1) ||
          (bathroomFilter === "2" && listing.bathrooms === 2) ||
          (bathroomFilter === "3+" && listing.bathrooms >= 3);

        const matchesVerified = !verifiedOnly || listing.verified;
        const matchesUnderpriced =
          !underpricedOnly || listing.priceInsight === "underpriced";

        return (
          matchesSearch &&
          matchesBudget &&
          matchesBedroom &&
          matchesBathroom &&
          matchesVerified &&
          matchesUnderpriced
        );
      });

    if (sortOption === "low-price") {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortOption === "high-price") {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else {
      filtered = [...filtered].sort(
        (a, b) => b.dynamicMatchScore - a.dynamicMatchScore
      );
    }

    return filtered;
  }, [
    databaseListings,
    searchTerm,
    sortOption,
    budgetFilter,
    bedroomFilter,
    bathroomFilter,
    verifiedOnly,
    underpricedOnly,
    t,
  ]);

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 animate-fade-up">
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-200">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse-glow" />
            {t("search.badge")}
          </p>
          <h1 className="text-3xl font-bold text-gradient sm:text-4xl">
            {t("search.title")}
          </h1>
          <p className="mt-2 text-slate-400">{t("search.subtitle")}</p>
        </div>

        <SearchTopBar
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          sortOption={sortOption}
          onSortOptionChange={setSortOption}
          budgetFilter={budgetFilter}
          onBudgetFilterChange={setBudgetFilter}
        />

        <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
          <SearchSidebar
            bedroomFilter={bedroomFilter}
            onBedroomFilterChange={setBedroomFilter}
            bathroomFilter={bathroomFilter}
            onBathroomFilterChange={setBathroomFilter}
            verifiedOnly={verifiedOnly}
            onVerifiedOnlyChange={setVerifiedOnly}
            underpricedOnly={underpricedOnly}
            onUnderpricedOnlyChange={setUnderpricedOnly}
          />

          <section>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-400">
                {t("search.showing", { count: filteredListings.length })}
              </p>
            </div>

            {filteredListings.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 text-center text-slate-400">
                {t("search.noListings")}
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={{
                      ...listing,
                      aiMatchScore: listing.dynamicMatchScore,
                      aiReasons: listing.dynamicReasons,
                    }}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
