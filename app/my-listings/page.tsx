"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { deleteListing, fetchMyListings } from "@/lib/supabase-listings";
import DeleteListingModal from "@/components/modals/DeleteListingModal";
import { Tables } from "@/types/supabase";

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function MyListingsPage() {
  const [listings, setListings] = useState<Tables<"listings">[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [listingToDelete, setListingToDelete] = useState<Tables<"listings"> | null>(null);

  async function loadListings() {
    setLoading(true);
    const data = await fetchMyListings();
    setListings(data);
    setLoading(false);
  }

  useEffect(() => { loadListings(); }, []);

  async function confirmDelete() {
    if (!listingToDelete) return;
    try {
      setDeletingId(listingToDelete.id);
      const imageUrls = [listingToDelete.image, ...(listingToDelete.images ?? [])].filter((url): url is string => Boolean(url));
      await deleteListing(listingToDelete.id, imageUrls);
      toast.success("Property deleted");
      setListingToDelete(null);
      await loadListings();
    } catch (error) {
      console.error(error);
      toast.error("Could not delete this property");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <main className="min-h-screen bg-[#f7f8f4] px-4 py-10 text-[#26372c] sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 border-b border-[#e2e8de] pb-7 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#8b7047]">Owner workspace</p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#20392b] sm:text-5xl">My properties</h1>
              <p className="mt-3 text-sm text-[#788477]">Manage the properties connected to your account.</p>
            </div>
            <Link href="/post-listing" className="inline-flex w-fit rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white hover:bg-[#365b42]">Add property +</Link>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#e3e9df] bg-white p-5"><p className="text-xs text-[#879187]">Total properties</p><p className="mt-2 font-serif text-3xl font-semibold text-[#254633]">{listings.length}</p></div>
            <div className="rounded-xl border border-[#e3e9df] bg-white p-5"><p className="text-xs text-[#879187]">Verified</p><p className="mt-2 font-serif text-3xl font-semibold text-[#254633]">{listings.filter((item) => item.verified).length}</p></div>
            <div className="rounded-xl border border-[#e3e9df] bg-white p-5"><p className="text-xs text-[#879187]">Awaiting verification</p><p className="mt-2 font-serif text-3xl font-semibold text-[#254633]">{listings.filter((item) => !item.verified).length}</p></div>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2">{[1,2].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl border border-[#e3e9df] bg-white" />)}</div>
          ) : listings.length === 0 ? (
            <section className="mt-8 rounded-2xl border border-dashed border-[#cbd7c7] bg-white px-6 py-16 text-center">
              <h2 className="font-serif text-2xl font-semibold text-[#263b2d]">No properties listed yet</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#788477]">Your submitted properties will appear here so you can manage their details and enquiries.</p>
              <Link href="/post-listing" className="mt-6 inline-flex rounded-xl bg-[#254633] px-5 py-3 text-sm font-semibold text-white">Add your first property</Link>
            </section>
          ) : (
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              {listings.map((listing) => (
                <article key={listing.id} className="overflow-hidden rounded-2xl border border-[#e3e9df] bg-white shadow-[0_14px_40px_-32px_rgba(31,55,39,.35)] sm:flex">
                  <div className="relative h-56 shrink-0 bg-[#edf1e9] sm:h-auto sm:w-56">
                    {listing.image ? <img src={listing.image} alt={listing.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs text-[#899487]">Image unavailable</div>}
                    <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold ${listing.verified ? "bg-[#edf4e8] text-[#52724a]" : "bg-[#f8f0df] text-[#8b7047]"}`}>{listing.verified ? "Verified" : "Pending verification"}</span>
                  </div>
                  <div className="min-w-0 flex-1 p-5">
                    <p className="text-xs text-[#879187]">{listing.neighborhood}, {listing.city}</p>
                    <h2 className="mt-1 text-lg font-semibold text-[#26372c]">{listing.title}</h2>
                    <p className="mt-3 font-serif text-2xl font-semibold text-[#254633]">{formatPrice(listing.price)}</p>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#788477]"><span>{listing.bedrooms} BHK</span><span>{listing.bathrooms} bath</span><span>{listing.sqft ? `${listing.sqft.toLocaleString("en-IN")} sq.ft.` : "Area not added"}</span></div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Link href={`/listing/${listing.id}`} className="rounded-lg bg-[#254633] px-3 py-2 text-xs font-semibold text-white">View</Link>
                      <Link href={`/edit-listing/${listing.id}`} className="rounded-lg border border-[#dfe6dc] px-3 py-2 text-xs font-semibold text-[#526252]">Edit</Link>
                      <Link href={`/my-listings/${listing.id}/inquiries`} className="rounded-lg border border-[#dfe6dc] px-3 py-2 text-xs font-semibold text-[#526252]">Enquiries</Link>
                      <button onClick={() => setListingToDelete(listing)} disabled={deletingId === listing.id} className="rounded-lg border border-[#efd9d7] px-3 py-2 text-xs font-semibold text-[#a34f4b] disabled:opacity-50">Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
      <DeleteListingModal isOpen={Boolean(listingToDelete)} listingTitle={listingToDelete?.title ?? ""} isDeleting={Boolean(deletingId)} onClose={() => setListingToDelete(null)} onConfirm={confirmDelete} />
    </>
  );
}
