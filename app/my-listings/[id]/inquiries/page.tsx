"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { fetchListingById, fetchReceivedInquiries } from "@/lib/supabase-listings";
import { useLanguage } from "@/components/context/LanguageContext";
import { Tables } from "@/types/supabase";

export default function ListingInquiriesPage() {
  const params = useParams<{ id: string }>();
  const { t } = useLanguage();

  const [listing, setListing] = useState<Tables<"listings"> | null>(null);
  const [inquiries, setInquiries] = useState<Tables<"inquiries">[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const listingData = await fetchListingById(params.id);
      const inquiryData = await fetchReceivedInquiries(params.id);

      setListing(listingData);
      setInquiries(inquiryData);
      setLoading(false);
    }

    loadData();
  }, [params.id]);

  if (loading) {
    return (
      <main className="min-h-screen px-6 py-12 text-white">
        {t("inquiries.loading")}
      </main>
    );
  }

  return (
    <main className="min-h-screen px-6 py-12 text-white">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/my-listings"
          className="inline-block rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-2 text-sm text-slate-300"
        >
          {t("listingInquiries.backToMyListings")}
        </Link>

        <h1 className="mt-6 text-3xl font-bold">{t("listingInquiries.title")}</h1>

        <p className="mt-2 text-slate-400">
          {listing?.title ?? t("listingInquiries.selectedListing")}
        </p>

        {inquiries.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 text-slate-400">
            {t("listingInquiries.empty")}
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {inquiries.map((inquiry) => (
              <div
                key={inquiry.id}
                className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">{inquiry.name}</h2>
                    <p className="text-sm text-slate-400">{inquiry.email}</p>
                  </div>

                  <p className="text-sm text-slate-500">
                    {inquiry.created_at
                      ? new Date(inquiry.created_at).toLocaleString()
                      : ""}
                  </p>
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-300">
                  {inquiry.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
