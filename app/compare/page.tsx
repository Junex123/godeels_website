"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCompareListings } from "@/components/context/CompareListingsContext";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { mockListings } from "@/data/mockListings";
import { Listing } from "@/types/listing";
import { useLanguage } from "@/components/context/LanguageContext";

export default function ComparePage() {
  const { t } = useLanguage();
  const { compareIds } = useCompareListings();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const dbListings = await fetchListings();
      if (cancelled) return;

      const normalized = dbListings.map(normalizeListing);
      const combined = [...normalized, ...mockListings];
      setListings(combined.filter((l) => compareIds.includes(l.id)));
      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [compareIds]);

  const priceInsightKey = (insight: string) =>
    insight === "underpriced"
      ? "listing.underpriced"
      : insight === "overpriced"
        ? "listing.overpriced"
        : "listing.fair";

  if (!loading && listings.length === 0) {
    return (
      <main className="min-h-screen px-6 py-12 text-center text-white">
        <h1 className="text-3xl font-bold text-gradient sm:text-4xl">
          {t("compare.title")}
        </h1>
        <p className="mt-4 text-slate-400">
          {t("compare.selectListings")}{" "}
          <Link href="/search" className="text-cyan-300 hover:text-cyan-200">
            {t("nav.search")}
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-3xl font-bold text-gradient sm:text-4xl">
          {t("compare.title")}
        </h1>

        {loading ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 text-center text-slate-400">
            {t("compare.loading")}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="glow-border rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
              >
                <h2 className="text-lg font-semibold">{listing.title}</h2>
                <p className="mt-1 text-sm text-slate-400">
                  {listing.neighborhood}
                </p>

                <p className="mt-4 text-2xl font-bold text-gradient">
                  ${listing.price}/mo
                </p>

                <dl className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-slate-400">{t("compare.bedrooms")}</dt>
                    <dd>{listing.bedrooms}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">{t("compare.bathrooms")}</dt>
                    <dd>{listing.bathrooms}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">{t("compare.size")}</dt>
                    <dd>
                      {listing.sqft} {t("card.sqft")}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">{t("compare.aiMatch")}</dt>
                    <dd className="text-cyan-300">{listing.aiMatchScore}%</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-slate-400">{t("compare.priceSignal")}</dt>
                    <dd className="capitalize text-emerald-300">
                      {t(priceInsightKey(listing.priceInsight))}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
