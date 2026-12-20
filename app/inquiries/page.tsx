"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  fetchAllReceivedInquiries,
  fetchSentInquiries,
} from "@/lib/supabase-listings";
import { useLanguage } from "@/components/context/LanguageContext";
import { Tables } from "@/types/supabase";

type InquiryWithListing = Tables<"inquiries"> & {
  listings: Pick<Tables<"listings">, "id" | "title" | "city" | "image"> | null;
};

export default function InquiriesPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"received" | "sent">("received");
  const [received, setReceived] = useState<InquiryWithListing[]>([]);
  const [sent, setSent] = useState<InquiryWithListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInquiries() {
      const receivedData = await fetchAllReceivedInquiries();
      const sentData = await fetchSentInquiries();

      setReceived(receivedData);
      setSent(sentData);
      setLoading(false);
    }

    loadInquiries();
  }, []);

  const currentList = activeTab === "received" ? received : sent;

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
        <h1 className="text-3xl font-bold text-gradient">{t("inquiries.title")}</h1>
        <p className="mt-2 text-slate-400">{t("inquiries.subtitle")}</p>

        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setActiveTab("received")}
            className={`rounded-2xl px-4 py-2 text-sm transition ${
              activeTab === "received"
                ? "btn-gradient text-white"
                : "border border-white/10 bg-white/5 backdrop-blur-xl text-slate-300"
            }`}
          >
            {t("inquiries.received")} ({received.length})
          </button>

          <button
            onClick={() => setActiveTab("sent")}
            className={`rounded-2xl px-4 py-2 text-sm transition ${
              activeTab === "sent"
                ? "btn-gradient text-white"
                : "border border-white/10 bg-white/5 backdrop-blur-xl text-slate-300"
            }`}
          >
            {t("inquiries.sent")} ({sent.length})
          </button>
        </div>

        {currentList.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-8 text-slate-400">
            {activeTab === "received" ? t("inquiries.noneReceived") : t("inquiries.noneSent")}
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {currentList.map((inquiry) => (
              <div
                key={inquiry.id}
                className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl p-6"
              >
                <div className="flex flex-wrap justify-between gap-4">
                  <div>
                    <p className="text-sm text-cyan-300">
                      {activeTab === "received" ? t("inquiries.receivedFor") : t("inquiries.sentAbout")}
                    </p>

                    <h2 className="mt-1 text-lg font-semibold">
                      {inquiry.listings?.title ?? t("inquiries.listing")}
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                      {inquiry.listings?.city}
                    </p>
                  </div>

                  <p className="text-sm text-slate-500">
                    {inquiry.created_at
                      ? new Date(inquiry.created_at).toLocaleString()
                      : ""}
                  </p>
                </div>

                <div className="mt-4 rounded-2xl bg-slate-900/60 p-4">
                  <p className="text-sm text-slate-400">
                    {activeTab === "received" ? t("inquiries.from") : t("inquiries.sentAs")}:
                  </p>
                  <p className="mt-1 text-sm text-white">
                    {inquiry.name} — {inquiry.email}
                  </p>

                  <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-300">
                    {inquiry.message}
                  </p>
                </div>

                <Link
                  href={`/listing/${inquiry.listing_id}`}
                  className="mt-4 inline-block rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
                >
                  {t("inquiries.viewListing")}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
