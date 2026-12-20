"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { useCompareListings } from "@/components/context/CompareListingsContext";
import { Listing } from "@/types/listing";
import { useSavedListings } from "@/components/context/SavedListingsContext";
import { useLanguage } from "@/components/context/LanguageContext";

export default function ListingCard({ listing }: { listing: Listing }) {
  const { toggleSaved, isSaved } = useSavedListings();
  const saved = isSaved(listing.id);

  const { toggleCompare, isCompared } = useCompareListings();
  const compared = isCompared(listing.id);

  const { t } = useLanguage();

  const priceInsightKey =
    listing.priceInsight === "underpriced"
      ? "listing.underpriced"
      : listing.priceInsight === "overpriced"
        ? "listing.overpriced"
        : "listing.fair";

  return (
    <div className="glow-border group overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_60px_-20px_rgba(139,92,246,0.45)]">
      <Link
        href={`/listing/${listing.id}`}
        className="relative block aspect-[4/3] cursor-pointer overflow-hidden"
      >
        <img
          src={listing.image}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
        <span className="absolute right-3 top-3 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
          {t("card.match", { score: listing.aiMatchScore })}
        </span>
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href={`/listing/${listing.id}`} className="block">
              <h2 className="text-lg font-semibold transition group-hover:text-cyan-300">
                {listing.title}
              </h2>
            </Link>
            <p className="text-sm text-slate-400">
              {listing.neighborhood}, {listing.city}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-lg font-bold text-gradient">
              ${listing.price}/mo
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
            {listing.bedrooms} {t("card.bed")}
          </span>
          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
            {listing.bathrooms} {t("card.bath")}
          </span>
          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1">
            {listing.sqft} {t("card.sqft")}
          </span>
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-emerald-300">
            {t(priceInsightKey)}
          </span>
        </div>

        {listing.aiReasons && listing.aiReasons.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {listing.aiReasons.slice(0, 3).map((reason) => (
              <span
                key={reason}
                className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-300"
              >
                {reason}
              </span>
            ))}
          </div>
        )}

        <p className="mt-4 text-sm text-slate-300">
          {t("card.source", { source: listing.source })}
        </p>

        <div className="mt-5 flex gap-3">
          <button
            onClick={() => {
              toggleSaved(listing.id);
              toast.success(
                saved ? t("toast.removedSaved") : t("toast.addedSaved"),
                { id: "save-toast" }
              );
            }}
            className={`rounded-2xl border px-4 py-2 text-sm backdrop-blur-xl transition ${
              saved
                ? "border-pink-400/30 bg-pink-400/10 text-pink-300"
                : "border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
            }`}
          >
            {saved ? t("card.saved") : t("card.save")}
          </button>

          <button
            onClick={() => {
              toggleCompare(listing.id);
              toast.success(
                compared ? t("toast.removedCompare") : t("toast.addedCompare"),
                { id: "compare-toast" }
              );
            }}
            className={`rounded-2xl border px-4 py-2 text-sm backdrop-blur-xl transition ${
              compared
                ? "border-cyan-400/30 bg-cyan-400/20 text-cyan-300"
                : "border-cyan-400/20 bg-cyan-400/10 text-cyan-300 hover:bg-cyan-400/20"
            }`}
          >
            {compared ? t("card.compared") : t("card.compare")}
          </button>

          <Link
            href={`/listing/${listing.id}`}
            className="btn-gradient ml-auto rounded-2xl px-4 py-2 text-sm font-medium text-white transition hover:scale-[1.02]"
          >
            {t("card.viewDetails")}
          </Link>
        </div>
      </div>
    </div>
  );
}
