"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCompareListings } from "@/components/context/CompareListingsContext";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { Listing } from "@/types/listing";

function formatPrice(price: number) {
  if (price >= 10000000) {
    return `₹${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 2)} Cr`;
  }
  if (price >= 100000) {
    return `₹${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)} L`;
  }
  return `₹${price.toLocaleString("en-IN")}`;
}

function formatRate(price: number, area: number) {
  if (!area) return "Not available";
  return `₹${Math.round(price / area).toLocaleString("en-IN")} / sq.ft.`;
}

type CompareRow = {
  label: string;
  getValue: (listing: Listing) => string;
  best?: (listings: Listing[], current: Listing) => boolean;
};

export default function ComparePage() {
  const { compareIds, toggleCompare } = useCompareListings();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(false);
      try {
        const rows = await fetchListings();
        if (cancelled) return;
        const selected = rows
          .filter((row) => compareIds.includes(row.id))
          .map(normalizeListing);
        setListings(selected);
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [compareIds]);

  const rows: CompareRow[] = useMemo(
    () => [
      { label: "Asking price", getValue: (item) => formatPrice(item.price) },
      {
        label: "Price per sq.ft.",
        getValue: (item) => formatRate(item.price, item.sqft),
        best: (all, item) =>
          item.sqft > 0 &&
          item.price / item.sqft ===
            Math.min(...all.filter((x) => x.sqft > 0).map((x) => x.price / x.sqft)),
      },
      { label: "Location", getValue: (item) => [item.neighborhood, item.city].filter(Boolean).join(", ") || "Not available" },
      {
        label: "Bedrooms",
        getValue: (item) => `${item.bedrooms} BHK`,
        best: (all, item) => item.bedrooms === Math.max(...all.map((x) => x.bedrooms)),
      },
      {
        label: "Bathrooms",
        getValue: (item) => String(item.bathrooms),
        best: (all, item) => item.bathrooms === Math.max(...all.map((x) => x.bathrooms)),
      },
      {
        label: "Property area",
        getValue: (item) => item.sqft ? `${item.sqft.toLocaleString("en-IN")} sq.ft.` : "Not available",
        best: (all, item) => item.sqft > 0 && item.sqft === Math.max(...all.map((x) => x.sqft)),
      },
      {
        label: "Listing status",
        getValue: (item) => item.verified ? "Verified listing" : "Not verified",
        best: (_all, item) => item.verified,
      },
    ],
    []
  );

  const removeListing = (id: string) => toggleCompare(id);

  return (
    <main className="min-h-screen bg-[#f7f8f4] px-4 py-9 text-[#26372c] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-5 border-b border-[#e2e8de] pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#71836d]">GoDeels · Property tools</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-5xl">Compare properties</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#758176] sm:text-base">
              Put your shortlisted homes side by side. Compare the numbers, location and key details before you decide.
            </p>
          </div>
          <Link href="/search" className="inline-flex w-fit items-center justify-center rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#365b42]">
            + Add properties
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e3e9df] bg-white p-10 text-center text-sm text-[#788477]">
            Loading your comparison…
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-[#eadfce] bg-white p-10 text-center">
            <h2 className="font-serif text-2xl text-[#263b2d]">We couldn’t load your properties</h2>
            <p className="mt-2 text-sm text-[#788477]">Check your connection and try again.</p>
            <button onClick={() => setListings([])} className="mt-5 rounded-xl border border-[#dce5d8] px-4 py-2 text-sm font-semibold text-[#385640]">Close</button>
          </div>
        ) : listings.length === 0 ? (
          <section className="rounded-2xl border border-dashed border-[#cbd7c7] bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef3e9] text-2xl text-[#54704f]">⇄</div>
            <h2 className="mt-5 font-serif text-2xl font-semibold text-[#263b2d]">Your comparison is waiting</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#788477]">
              Add up to three properties from search results. They’ll appear here in one clear side-by-side view.
            </p>
            <Link href="/search" className="mt-6 inline-flex rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#365b42]">
              Explore properties
            </Link>
          </section>
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-[#526252]">{listings.length} of 3 properties selected</p>
              <p className="text-xs text-[#879187]">Values are based on the listing details provided.</p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#e1e7dd] bg-white shadow-[0_18px_55px_-42px_rgba(31,55,39,.35)]">
              <div className="grid border-b border-[#e7ece4] bg-[#fbfcf9]" style={{ gridTemplateColumns: `minmax(150px, 0.8fr) repeat(${listings.length}, minmax(210px, 1fr))` }}>
                <div className="flex items-end p-5">
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a9688]">Property overview</span>
                </div>
                {listings.map((listing) => (
                  <div key={listing.id} className="border-l border-[#e7ece4] p-4 sm:p-5">
                    <div className="relative mb-4 aspect-[16/10] overflow-hidden rounded-xl bg-[#edf1e9]">
                      {listing.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={listing.image} alt={listing.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-[#899487]">Image unavailable</div>
                      )}
                      {listing.verified && <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#426044] shadow-sm">✓ Verified</span>}
                    </div>
                    <h2 className="line-clamp-2 min-h-12 text-sm font-bold leading-5 text-[#26372c]">{listing.title}</h2>
                    <p className="mt-1 line-clamp-1 text-xs text-[#879187]">{listing.neighborhood}, {listing.city}</p>
                    <p className="mt-3 font-serif text-2xl font-semibold text-[#254633]">{formatPrice(listing.price)}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Link href={`/listing/${listing.id}`} className="rounded-lg bg-[#254633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#365b42]">View property</Link>
                      <button onClick={() => removeListing(listing.id)} className="rounded-lg border border-[#e2e8de] px-3 py-2 text-xs font-semibold text-[#788477] hover:bg-[#f7f8f4]">Remove</button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[640px]" style={{ display: "grid", gridTemplateColumns: `minmax(150px, 0.8fr) repeat(${listings.length}, minmax(210px, 1fr))` }}>
                  {rows.map((row, index) => (
                    <div key={row.label} className="contents">
                      <div className={`flex items-center px-5 py-4 text-xs font-semibold text-[#718071] ${index % 2 === 0 ? "bg-[#f8faf6]" : "bg-white"}`}>{row.label}</div>
                      {listings.map((listing) => {
                        const isBest = listings.length > 1 && row.best?.(listings, listing);
                        return (
                          <div key={listing.id + row.label} className={`flex min-h-[56px] items-center justify-between gap-2 border-l border-[#edf0ea] px-4 py-4 text-sm ${index % 2 === 0 ? "bg-[#f8faf6]" : "bg-white"}`}>
                            <span className="font-medium text-[#344538]">{row.getValue(listing)}</span>
                            {isBest && <span className="shrink-0 rounded-full bg-[#edf4e8] px-2 py-1 text-[10px] font-bold text-[#52724a]">Best</span>}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 rounded-xl border border-[#e4e9e0] bg-[#f0f4ec] px-4 py-3 text-xs leading-5 text-[#687768]">
              “Best” highlights are calculated only from the properties currently selected. A lower price per sq.ft. is not automatically the better purchase; consider condition, building, exact location and legal checks too.
            </div>
          </>
        )}
      </div>
    </main>
  );
}
