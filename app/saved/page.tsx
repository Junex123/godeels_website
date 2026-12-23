"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ListingCard from "@/components/listings/ListingCard";
import { useSavedListings } from "@/components/context/SavedListingsContext";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { Listing } from "@/types/listing";

export default function SavedPage() {
  const { savedIds } = useSavedListings();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(false);
      try {
        const rows = await fetchListings();
        if (active) setListings(rows.filter((row) => savedIds.includes(row.id)).map(normalizeListing));
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [savedIds]);

  return (
    <main className="min-h-screen bg-[#f7f8f4] px-4 py-10 text-[#26372c] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 border-b border-[#e2e8de] pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7047]">Your shortlist</p>
            <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-5xl">Saved properties</h1>
            <p className="mt-3 text-sm text-[#788477]">Keep the properties you’re considering together in one place.</p>
          </div>
          <Link href="/search" className="inline-flex w-fit rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#365b42]">Explore properties →</Link>
        </div>

        <div className="mt-7 flex items-center justify-between">
          <p className="text-sm font-semibold text-[#526252]">{savedIds.length} saved {savedIds.length === 1 ? "property" : "properties"}</p>
          <Link href="/compare" className="text-sm font-semibold text-[#456344] underline-offset-4 hover:underline">Compare shortlist</Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1,2,3].map((item) => <div key={item} className="h-[340px] animate-pulse rounded-2xl border border-[#e4e9e0] bg-white" />)}</div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-[#eadfce] bg-white p-10 text-center text-sm text-[#788477]">We couldn’t load your saved properties. Please refresh and try again.</div>
        ) : listings.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-dashed border-[#cbd7c7] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef3e9] text-2xl text-[#54704f]">♡</div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-[#263b2d]">Your shortlist starts here</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#788477]">Save properties while browsing and they’ll be collected here for a closer look.</p>
            <Link href="/search" className="mt-6 inline-flex rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white hover:bg-[#365b42]">Find properties</Link>
          </section>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div>
        )}
      </div>
    </main>
  );
}
