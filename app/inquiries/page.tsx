"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { fetchAllReceivedInquiries, fetchSentInquiries } from "@/lib/supabase-listings";
import { Tables } from "@/types/supabase";

type InquiryWithListing = Tables<"inquiries"> & {
  listings: Pick<Tables<"listings">, "id" | "title" | "city" | "image"> | null;
};
type ViewTab = "received" | "sent" | "contacts";

export default function InquiriesPage() {
  const [activeTab, setActiveTab] = useState<ViewTab>("received");
  const [received, setReceived] = useState<InquiryWithListing[]>([]);
  const [sent, setSent] = useState<InquiryWithListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [contactSearch, setContactSearch] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [receivedData, sentData] = await Promise.all([fetchAllReceivedInquiries(), fetchSentInquiries()]);
        if (active) { setReceived(receivedData); setSent(sentData); }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const contacts = useMemo(() => {
    const unique = new Map<string, InquiryWithListing>();
    [...received].sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? "")).forEach((item) => {
      const key = item.email.trim().toLowerCase();
      if (key && !unique.has(key)) unique.set(key, item);
    });
    const query = contactSearch.trim().toLowerCase();
    return [...unique.values()].filter((item) => !query || [item.name, item.email, item.listings?.title ?? "", item.listings?.city ?? ""].join(" ").toLowerCase().includes(query));
  }, [received, contactSearch]);

  const currentList = activeTab === "received" ? received : sent;

  return (
    <main className="min-h-screen bg-[#f7f8f4] px-4 py-10 text-[#26372c] sm:px-6 sm:py-14">
      <div className="mx-auto max-w-5xl">
        <div className="border-b border-[#e2e8de] pb-7">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7047]">Conversations & relationships</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-5xl">Inquiries & contacts</h1>
          <p className="mt-3 text-sm text-[#788477]">Manage property enquiries and keep the people you’ve connected with close at hand.</p>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl border border-[#e1e7dd] bg-white p-1">
            <button onClick={() => setActiveTab("received")} className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${activeTab === "received" ? "bg-[#254633] text-white" : "text-[#687568] hover:bg-[#f3f6f0]"}`}>Received <span className="ml-1 opacity-75">{received.length}</span></button>
            <button onClick={() => setActiveTab("sent")} className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${activeTab === "sent" ? "bg-[#254633] text-white" : "text-[#687568] hover:bg-[#f3f6f0]"}`}>Sent <span className="ml-1 opacity-75">{sent.length}</span></button>
            <button onClick={() => setActiveTab("contacts")} className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${activeTab === "contacts" ? "bg-[#254633] text-white" : "text-[#687568] hover:bg-[#f3f6f0]"}`}>My contacts <span className="ml-1 opacity-75">{new Set(received.map((item) => item.email.toLowerCase())).size}</span></button>
          </div>
          {activeTab !== "contacts" && <p className="text-xs text-[#879187]">{currentList.length} {currentList.length === 1 ? "conversation" : "conversations"}</p>}
        </div>

        {loading ? (
          <div className="mt-6 space-y-4">{[1,2,3].map((item) => <div key={item} className="h-40 animate-pulse rounded-2xl border border-[#e3e9df] bg-white" />)}</div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-[#eadfce] bg-white p-10 text-center text-sm text-[#788477]">We couldn’t load your enquiries. Please refresh and try again.</div>
        ) : activeTab === "contacts" ? (
          <section className="mt-6">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div><h2 className="font-serif text-2xl font-semibold text-[#263b2d]">Your contact book</h2><p className="mt-1 text-sm text-[#788477]">People who have contacted you about your properties, grouped by email address.</p></div>
              <input value={contactSearch} onChange={(event) => setContactSearch(event.target.value)} placeholder="Search name, email or property" className="w-full rounded-xl border border-[#dfe6dc] bg-white px-4 py-3 text-sm outline-none placeholder:text-[#9aa49a] focus:border-[#8da184] sm:max-w-xs" />
            </div>
            {contacts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#cbd7c7] bg-white px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef3e9] text-2xl text-[#54704f]">♧</div>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#263b2d]">{received.length ? "No contacts match your search" : "Your contacts will appear here"}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#788477]">{received.length ? "Try another name, email or property." : "When someone sends an enquiry about one of your properties, their contact details will be collected here automatically."}</p>
                {received.length === 0 && <Link href="/my-listings" className="mt-6 inline-flex rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white">View my properties</Link>}
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {contacts.map((contact) => (
                  <article key={contact.email.toLowerCase()} className="rounded-2xl border border-[#e3e9df] bg-white p-5 shadow-[0_14px_40px_-35px_rgba(31,55,39,.3)]">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#edf3e9] font-serif text-lg font-semibold text-[#456344]">{contact.name.trim().charAt(0).toUpperCase() || "?"}</div>
                      <div className="min-w-0 flex-1"><h3 className="font-semibold text-[#26372c]">{contact.name}</h3><a href={`mailto:${contact.email}`} className="mt-1 block truncate text-sm text-[#54704f] hover:underline">{contact.email}</a></div>
                    </div>
                    <div className="mt-4 border-t border-[#edf0ea] pt-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8b7047]">Last enquiry about</p>
                      <p className="mt-1 text-sm font-medium text-[#526252]">{contact.listings?.title ?? "Property listing"}</p>
                      <p className="mt-1 text-xs text-[#879187]">{contact.listings?.city ?? ""}{contact.created_at ? ` · ${new Date(contact.created_at).toLocaleDateString("en-IN")}` : ""}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <a href={`mailto:${contact.email}`} className="rounded-lg bg-[#254633] px-3 py-2 text-xs font-semibold text-white hover:bg-[#365b42]">Email contact</a>
                      {contact.listing_id && <Link href={`/listing/${contact.listing_id}`} className="rounded-lg border border-[#dfe6dc] px-3 py-2 text-xs font-semibold text-[#526252]">View property</Link>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : currentList.length === 0 ? (
          <section className="mt-6 rounded-2xl border border-dashed border-[#cbd7c7] bg-white px-6 py-16 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#263b2d]">{activeTab === "received" ? "No enquiries received yet" : "No enquiries sent yet"}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#788477]">{activeTab === "received" ? "When someone contacts you about a property, their message will appear here." : "When you enquire about a property, your message history will appear here."}</p>
            {activeTab === "sent" && <Link href="/search" className="mt-6 inline-flex rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white">Browse properties</Link>}
          </section>
        ) : (
          <div className="mt-6 space-y-4">
            {currentList.map((inquiry) => (
              <article key={inquiry.id} className="rounded-2xl border border-[#e3e9df] bg-white p-5 shadow-[0_14px_40px_-35px_rgba(31,55,39,.3)] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8b7047]">{activeTab === "received" ? "Enquiry received for" : "Your enquiry about"}</p>
                    <h2 className="mt-1 text-lg font-semibold text-[#26372c]">{inquiry.listings?.title ?? "Property listing"}</h2>
                    <p className="mt-1 text-xs text-[#879187]">{inquiry.listings?.city ?? ""}</p>
                  </div>
                  <time className="text-xs text-[#879187]">{inquiry.created_at ? new Date(inquiry.created_at).toLocaleString("en-IN") : ""}</time>
                </div>
                <div className="mt-5 rounded-xl bg-[#f7f8f4] p-4">
                  <p className="text-xs font-semibold text-[#687568]">{activeTab === "received" ? "From" : "Sent by"}: <span className="font-normal text-[#344538]">{inquiry.name} · {inquiry.email}</span></p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#536255]">{inquiry.message}</p>
                </div>
                {inquiry.listing_id && <Link href={`/listing/${inquiry.listing_id}`} className="mt-4 inline-flex text-sm font-semibold text-[#456344] underline-offset-4 hover:underline">View property →</Link>}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
