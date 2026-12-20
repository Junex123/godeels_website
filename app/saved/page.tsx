"use client";

import { useEffect, useState } from "react";
import ListingCard from "@/components/listings/ListingCard";
import { useSavedListings } from "@/components/context/SavedListingsContext";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { mockListings } from "@/data/mockListings";
import { Listing } from "@/types/listing";
import Link from "next/link";
import { useLanguage } from "@/components/context/LanguageContext";

export default function SavedPage() {
  const { t } = useLanguage();
  const { savedIds } = useSavedListings();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const dbListings = await fetchListings();
      if (cancelled) return;

      const normalized = dbListings.map(normalizeListing);
      const combined = [...normalized, ...mockListings];
      setListings(combined.filter((listing) => savedIds.includes(listing.id)));
      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [savedIds]);

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="animate-fade-up">
          <h1 className="text-3xl font-bold text-gradient sm:text-4xl">
            {t("saved.title")}
          </h1>
          <p className="mt-2 text-slate-400">{t("saved.subtitle")}</p>
        </div>

        {loading ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 text-center text-slate-400">
            {t("saved.loading")}
          </div>
        ) : listings.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-10 text-center text-slate-400">
            {t("saved.empty")}{" "}
            <Link href="/search" className="text-cyan-300 hover:text-cyan-200">
              {t("saved.browseListings")}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
