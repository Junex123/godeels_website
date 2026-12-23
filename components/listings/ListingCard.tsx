"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { useCompareListings } from "@/components/context/CompareListingsContext";
import { Listing } from "@/types/listing";
import { useSavedListings } from "@/components/context/SavedListingsContext";

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function ListingCard({ listing }: { listing: Listing }) {
  const { toggleSaved, isSaved } = useSavedListings();
  const saved = isSaved(listing.id);
  const { toggleCompare, isCompared } = useCompareListings();
  const compared = isCompared(listing.id);

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#e5e9e1] bg-white shadow-[0_12px_35px_-28px_rgba(24,35,31,.3)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-28px_rgba(24,35,31,.35)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#edf1e9]">
        <Link href={`/listing/${listing.id}`} className="block h-full w-full">
          {listing.image ? (
            <img src={listing.image} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[#899487]">Property image unavailable</div>
          )}
        </Link>
        {listing.verified && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#426044] shadow-sm">✓ Verified listing</span>}
        <button type="button" aria-label={saved ? "Remove from saved properties" : "Save property"} onClick={() => { toggleSaved(listing.id); toast.success(saved ? "Removed from saved" : "Added to saved", { id: "save-toast" }); }} className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur transition ${saved ? "bg-[#f7e6e8] text-[#b64c5b]" : "bg-white/95 text-[#526052] hover:bg-white"}`}>
          {saved ? "♥" : "♡"}
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/listing/${listing.id}`} className="block">
              <h2 className="line-clamp-1 text-base font-semibold text-[#243329] transition group-hover:text-[#55704e]">{listing.title}</h2>
            </Link>
            <p className="mt-1 line-clamp-1 text-xs text-[#849087]">{listing.neighborhood}, {listing.city}</p>
          </div>
          <p className="shrink-0 text-base font-bold tracking-tight text-[#263d2e]">{formatPrice(listing.price)}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-y border-[#edf0e9] py-3 text-xs text-[#68756a]">
          <span>{listing.bedrooms} BHK</span><span className="text-[#c5ccc1]">•</span>
          <span>{listing.bathrooms} bath</span><span className="text-[#c5ccc1]">•</span>
          <span>{listing.sqft.toLocaleString("en-IN")} sq.ft.</span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={() => { toggleCompare(listing.id); toast.success(compared ? "Removed from compare" : "Added to compare", { id: "compare-toast" }); }} className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${compared ? "border-[#9bb68b] bg-[#eff5e9] text-[#456142]" : "border-[#e3e8df] text-[#68756a] hover:bg-[#f5f7f2]"}`}>
            {compared ? "Added to compare" : "Compare"}
          </button>
          <Link href={`/listing/${listing.id}`} className="ml-auto rounded-xl bg-[#203b2e] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#31533f]">View details →</Link>
        </div>
      </div>
    </article>
  );
}
