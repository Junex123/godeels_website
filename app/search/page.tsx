"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import ListingCard from "@/components/listings/ListingCard";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { Listing } from "@/types/listing";
import { Tables } from "@/types/supabase";

type SearchMode = "Buy" | "Rent" | "New projects" | "Commercial";
type ViewMode = "grid" | "list";

const modes: SearchMode[] = ["Buy", "Rent", "New projects", "Commercial"];
const localities = ["Vasai", "Virar", "Nalasopara", "Naigaon", "Bhayandar", "Mira Road"];

const budgetRanges = [
  { value: "any", label: "Any budget", min: 0, max: Infinity },
  { value: "under-25", label: "Under ₹25 lakh", min: 0, max: 2500000 },
  { value: "25-50", label: "₹25–50 lakh", min: 2500000, max: 5000000 },
  { value: "50-75", label: "₹50–75 lakh", min: 5000000, max: 7500000 },
  { value: "75-100", label: "₹75 lakh–1 crore", min: 7500000, max: 10000000 },
  { value: "100-plus", label: "Above ₹1 crore", min: 10000000, max: Infinity },
];

const propertyTypes = [
  { value: "any", label: "All property types", terms: [] },
  { value: "apartment", label: "Flat / Apartment", terms: ["apartment", "flat", "bhk"] },
  { value: "house", label: "Independent house / Villa", terms: ["house", "bungalow", "villa", "independent"] },
  { value: "plot", label: "Residential plot", terms: ["plot", "land"] },
  { value: "commercial", label: "Commercial property", terms: ["commercial", "office", "shop", "warehouse"] },
];

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

function SectionHeading({ children }: { children: ReactNode }) {
  return <h3 className="mb-3 text-[13px] font-bold tracking-wide text-[#26372d]">{children}</h3>;
}

export default function SearchPage() {
  const [mode, setMode] = useState<SearchMode>("Buy");
  const [searchTerm, setSearchTerm] = useState("");
  const [locality, setLocality] = useState("any");
  const [budgetFilter, setBudgetFilter] = useState("any");
  const [propertyType, setPropertyType] = useState("any");
  const [bedroomFilter, setBedroomFilter] = useState("any");
  const [bathroomFilter, setBathroomFilter] = useState("any");
  const [minArea, setMinArea] = useState("any");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [underpricedOnly, setUnderpricedOnly] = useState(false);
  const [sortOption, setSortOption] = useState("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [pageNumber, setPageNumber] = useState(1);
  const [databaseListings, setDatabaseListings] = useState<Tables<"listings">[]>([]);
  const [loading, setLoading] = useState(true);
  const pageSize = 9;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const intent = params.get("intent");
    const location = params.get("location");
    const budget = params.get("budget");
    const type = params.get("type");
    const bedrooms = params.get("bedrooms");

    if (intent) {
      const matchedMode = modes.find((item) => item.toLowerCase().replace(" ", "-") === intent.toLowerCase());
      if (matchedMode) setMode(matchedMode);
    }
    if (location) setSearchTerm(location);
    if (bedrooms && ["1", "2", "3", "4+"].includes(bedrooms)) setBedroomFilter(bedrooms);
    if (budget) {
      const normalized = budget.toLowerCase().replaceAll(" ", "");
      const matched = budgetRanges.find((item) => item.label.toLowerCase().replaceAll(" ", "") === normalized);
      if (matched) setBudgetFilter(matched.value);
    }
    if (type) {
      const aliases: Record<string, string> = { apartment: "apartment", "independent house": "house", house: "house", plot: "plot", commercial: "commercial" };
      const normalizedType = aliases[type.toLowerCase()] ?? type.toLowerCase();
      const matched = propertyTypes.find((item) => item.value === normalizedType || item.label.toLowerCase() === type.toLowerCase());
      if (matched) setPropertyType(matched.value);
    }

    let active = true;
    async function loadListings() {
      try {
        const listings = await fetchListings();
        if (active) setDatabaseListings(listings);
      } catch (error) {
        console.error("Unable to load property listings", error);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadListings();
    return () => { active = false; };
  }, []);

  const filteredListings = useMemo(() => {
    let results = databaseListings.map(normalizeListing);
    const terms = searchTerm.trim().toLowerCase().split(/\s+/).filter(Boolean).filter((term) => !["in", "at", "near", "for"].includes(term));

    if (terms.length) {
      results = results.filter((listing) => {
        const searchable = [listing.title, listing.city, listing.neighborhood].join(" ").toLowerCase();
        return terms.every((term) => searchable.includes(term));
      });
    }

    if (locality !== "any") {
      results = results.filter((listing) => `${listing.city} ${listing.neighborhood}`.toLowerCase().includes(locality.toLowerCase()));
    }

    const selectedBudget = budgetRanges.find((item) => item.value === budgetFilter) ?? budgetRanges[0];
    if (budgetFilter !== "any") {
      results = results.filter((listing) => listing.price >= selectedBudget.min && listing.price <= selectedBudget.max);
    }

    const selectedType = propertyTypes.find((item) => item.value === propertyType);
    if (selectedType && selectedType.terms.length) {
      results = results.filter((listing) => selectedType.terms.some((term) => listing.title.toLowerCase().includes(term)));
    }

    if (bedroomFilter !== "any") {
      results = results.filter((listing) => bedroomFilter === "4+" ? listing.bedrooms >= 4 : listing.bedrooms === Number(bedroomFilter));
    }
    if (bathroomFilter !== "any") {
      results = results.filter((listing) => bathroomFilter === "3+" ? listing.bathrooms >= 3 : listing.bathrooms === Number(bathroomFilter));
    }
    if (minArea !== "any") results = results.filter((listing) => listing.sqft >= Number(minArea));
    if (verifiedOnly) results = results.filter((listing) => listing.verified);
    if (underpricedOnly) results = results.filter((listing) => listing.priceInsight === "underpriced");

    if (sortOption === "price-low") results.sort((a, b) => a.price - b.price);
    else if (sortOption === "price-high") results.sort((a, b) => b.price - a.price);
    else if (sortOption === "area") results.sort((a, b) => b.sqft - a.sqft);
    else {
      const createdAt = new Map(databaseListings.map((item) => [item.id, item.created_at ? new Date(item.created_at).getTime() : 0]));
      results.sort((a, b) => (createdAt.get(b.id) ?? 0) - (createdAt.get(a.id) ?? 0));
    }

    return results;
  }, [databaseListings, searchTerm, locality, budgetFilter, propertyType, bedroomFilter, bathroomFilter, minArea, verifiedOnly, underpricedOnly, sortOption]);

  useEffect(() => setPageNumber(1), [searchTerm, locality, budgetFilter, propertyType, bedroomFilter, bathroomFilter, minArea, verifiedOnly, sortOption]);

  const activeFilters = [
    searchTerm.trim() ? { label: `Search: ${searchTerm}`, clear: () => setSearchTerm("") } : null,
    locality !== "any" ? { label: locality, clear: () => setLocality("any") } : null,
    budgetFilter !== "any" ? { label: budgetRanges.find((item) => item.value === budgetFilter)?.label ?? "Budget", clear: () => setBudgetFilter("any") } : null,
    propertyType !== "any" ? { label: propertyTypes.find((item) => item.value === propertyType)?.label ?? "Type", clear: () => setPropertyType("any") } : null,
    bedroomFilter !== "any" ? { label: `${bedroomFilter} BHK`, clear: () => setBedroomFilter("any") } : null,
    bathroomFilter !== "any" ? { label: `${bathroomFilter} bathrooms`, clear: () => setBathroomFilter("any") } : null,
    minArea !== "any" ? { label: `${Number(minArea).toLocaleString("en-IN")}+ sq.ft.`, clear: () => setMinArea("any") } : null,
    verifiedOnly ? { label: "Verified only", clear: () => setVerifiedOnly(false) } : null,
    underpricedOnly ? { label: "Below-market signal", clear: () => setUnderpricedOnly(false) } : null,
  ].filter((item): item is { label: string; clear: () => void } => Boolean(item));

  const pageCount = Math.max(1, Math.ceil(filteredListings.length / pageSize));
  const visibleListings = filteredListings.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

  function clearFilters() {
    setSearchTerm("");
    setLocality("any");
    setBudgetFilter("any");
    setPropertyType("any");
    setBedroomFilter("any");
    setBathroomFilter("any");
    setMinArea("any");
    setVerifiedOnly(false);
    setUnderpricedOnly(false);
  }

  return (
    <main className="min-h-screen bg-[#f6f4ee] text-[#26342b]">
      <section className="border-b border-[#e7e1d4] bg-[#fffdf8]">
        <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-8 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#7d857a]">
            <span>Home</span><span>/</span><span className="text-[#344d39]">Property search</span>
          </div>
          <div className="mt-5 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.19em] text-[#8b7047]">GoDeels · Property marketplace</p>
              <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#26382d] sm:text-5xl">Find a property worth coming home to.</h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#73796f]">Search homes, land and commercial spaces across Vasai, Virar and the surrounding communities.</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#7b8178]">
              <span className="h-px w-8 bg-[#b8a37d]" />
              <span>Local knowledge. Better property decisions.</span>
            </div>
          </div>

          <div className="mt-7 rounded-sm border border-[#e5dfd2] bg-white shadow-[0_8px_24px_-20px_rgba(40,45,35,.35)]">
            <div className="flex flex-wrap border-b border-[#eee9df] bg-[#faf8f2]">
              {modes.map((item) => (
                <button key={item} type="button" onClick={() => setMode(item)} className={`relative px-5 py-3.5 text-sm font-semibold transition ${mode === item ? "bg-white text-[#304b37]" : "text-[#7c8177] hover:text-[#304b37]"}`}>
                  {item}
                  {mode === item && <span className="absolute inset-x-4 bottom-0 h-[2px] bg-[#8b7047]" />}
                </button>
              ))}
            </div>
            <div className="grid gap-0 md:grid-cols-[1.5fr_1fr_1fr_auto]">
              <label className="flex min-w-0 flex-col border-b border-[#eee9df] px-5 py-3 md:border-b-0 md:border-r">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8b7047]">Location / project</span>
                <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Enter locality, landmark or project" className="w-full border-0 bg-transparent p-0 text-sm text-[#29382e] outline-none placeholder:text-[#a3a69d] focus:ring-0" />
              </label>
              <label className="flex flex-col border-b border-[#eee9df] px-5 py-3 md:border-b-0 md:border-r">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8b7047]">Budget range</span>
                <select value={budgetFilter} onChange={(event) => setBudgetFilter(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm text-[#29382e] outline-none focus:ring-0">
                  {budgetRanges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <label className="flex flex-col px-5 py-3">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.15em] text-[#8b7047]">Property category</span>
                <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm text-[#29382e] outline-none focus:ring-0">
                  {propertyTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </label>
              <button type="button" onClick={() => document.getElementById("search-results")?.scrollIntoView({ behavior: "smooth" })} className="m-2 bg-[#304b37] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#3e6047]">Search properties&nbsp; →</button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#82877d]">
            <span className="mr-1 font-semibold text-[#596357]">Popular locations</span>
            {localities.slice(0, 4).map((place) => <button key={place} onClick={() => { setLocality(place); setSearchTerm(""); }} className={`border px-3 py-1.5 transition ${locality === place ? "border-[#9b8866] bg-[#f4efe4] text-[#57472f]" : "border-[#e5dfd2] bg-white text-[#72796f] hover:border-[#b9a987]"}`}>{place}</button>)}
          </div>
        </div>
      </section>

      <section id="search-results" className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[#e5dfd2] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8b7047]">{mode} properties</p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#293a2f]">Properties matching your search</h2>
            <p className="mt-1 text-xs text-[#858a80]">{loading ? "Fetching the latest listings…" : `Showing ${filteredListings.length ? (pageNumber - 1) * pageSize + 1 : 0}–${Math.min(pageNumber * pageSize, filteredListings.length)} of ${filteredListings.length} properties`}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[#777e74]">Sort by
              <select value={sortOption} onChange={(event) => setSortOption(event.target.value)} className="border border-[#e1dccf] bg-white px-3 py-2.5 text-xs font-semibold text-[#354438] outline-none">
                <option value="newest">Newest first</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="area">Largest area</option>
              </select>
            </label>
            <div className="flex border border-[#e1dccf] bg-white p-1" aria-label="Results view">
              <button onClick={() => setViewMode("grid")} aria-label="Grid view" className={`px-3 py-2 text-xs ${viewMode === "grid" ? "bg-[#304b37] text-white" : "text-[#737b70]"}`}>▦</button>
              <button onClick={() => setViewMode("list")} aria-label="List view" className={`px-3 py-2 text-xs ${viewMode === "list" ? "bg-[#304b37] text-white" : "text-[#737b70]"}`}>☷</button>
            </div>
          </div>
        </div>

        {activeFilters.length > 0 && <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-[#687267]">Applied filters</span>
          {activeFilters.map((filter) => <button key={filter.label} onClick={filter.clear} className="inline-flex items-center gap-2 border border-[#ded7c8] bg-[#fffdf8] px-3 py-1.5 text-xs text-[#5f695e] hover:border-[#aa9874]">{filter.label}<span aria-hidden="true">×</span></button>)}
          <button onClick={clearFilters} className="ml-1 text-xs font-semibold text-[#765e39] underline underline-offset-2">Clear all</button>
        </div>}

        <div className="grid items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
          <aside className="border border-[#e5dfd2] bg-white">
            <div className="flex items-center justify-between border-b border-[#eee9df] bg-[#faf8f2] px-5 py-4">
              <div><h3 className="font-serif text-lg font-semibold text-[#2c3c31]">Refine search</h3><p className="mt-0.5 text-[11px] text-[#92958b]">{activeFilters.length} filters applied</p></div>
              <button onClick={clearFilters} className="text-[11px] font-semibold text-[#826a43] underline underline-offset-2">Reset</button>
            </div>
            <div className="divide-y divide-[#eee9df] px-5">
              <div className="py-5">
                <SectionHeading>Locality</SectionHeading>
                <select value={locality} onChange={(event) => setLocality(event.target.value)} className="w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-2.5 text-sm text-[#39463b] outline-none focus:border-[#a99570]">
                  <option value="any">All nearby locations</option>{localities.map((place) => <option key={place} value={place}>{place}</option>)}
                </select>
              </div>
              <div className="py-5">
                <SectionHeading>Budget</SectionHeading>
                <select value={budgetFilter} onChange={(event) => setBudgetFilter(event.target.value)} className="w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-2.5 text-sm text-[#39463b] outline-none focus:border-[#a99570]">
                  {budgetRanges.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
              </div>
              <div className="py-5">
                <SectionHeading>Bedrooms</SectionHeading>
                <div className="grid grid-cols-4 gap-1.5">
                  {["any", "1", "2", "3+"].map((item) => <button key={item} onClick={() => setBedroomFilter(item)} className={`border py-2 text-xs font-semibold transition ${bedroomFilter === item ? "border-[#304b37] bg-[#304b37] text-white" : "border-[#e4dfd4] bg-white text-[#697369] hover:border-[#9aab91]"}`}>{item === "any" ? "Any" : item === "3+" ? "3+" : item}</button>)}
                </div>
                <p className="mt-2 text-[10px] text-[#999c92]">Select the number of bedrooms (BHK).</p>
              </div>
              <div className="py-5">
                <SectionHeading>Bathrooms</SectionHeading>
                <div className="grid grid-cols-4 gap-1.5">
                  {["any", "1", "2", "3+"].map((item) => <button key={item} onClick={() => setBathroomFilter(item)} className={`border py-2 text-xs font-semibold transition ${bathroomFilter === item ? "border-[#304b37] bg-[#304b37] text-white" : "border-[#e4dfd4] bg-white text-[#697369] hover:border-[#9aab91]"}`}>{item === "any" ? "Any" : item}</button>)}
                </div>
              </div>
              <div className="py-5">
                <SectionHeading>Property area</SectionHeading>
                <select value={minArea} onChange={(event) => setMinArea(event.target.value)} className="w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-2.5 text-sm text-[#39463b] outline-none focus:border-[#a99570]">
                  <option value="any">Any area</option><option value="300">300+ sq.ft.</option><option value="500">500+ sq.ft.</option><option value="700">700+ sq.ft.</option><option value="900">900+ sq.ft.</option><option value="1200">1,200+ sq.ft.</option><option value="1500">1,500+ sq.ft.</option>
                </select>
              </div>
              <div className="py-5">
                <SectionHeading>Property type</SectionHeading>
                <div className="space-y-2.5">
                  {propertyTypes.map((item) => <label key={item.value} className="flex cursor-pointer items-center gap-2.5 text-xs text-[#667166]"><input type="radio" name="property-type" checked={propertyType === item.value} onChange={() => setPropertyType(item.value)} className="h-3.5 w-3.5 accent-[#304b37]" />{item.label}</label>)}
                </div>
              </div>
              <div className="py-5">
                <SectionHeading>Listing status</SectionHeading>
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-[#667166]"><input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} className="h-3.5 w-3.5 accent-[#304b37]" />Verified listings only</label>
                <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-xs text-[#667166]"><input type="checkbox" checked={underpricedOnly} onChange={(event) => setUnderpricedOnly(event.target.checked)} className="h-3.5 w-3.5 accent-[#304b37]" />Show below-market signals</label>
                <p className="mt-2 text-[10px] leading-4 text-[#999c92]">Based on the listing’s stored price insight, not an independent valuation.</p>
              </div>
            </div>
            <div className="border-t border-[#eee9df] bg-[#faf8f2] px-5 py-4">
              <p className="font-serif text-sm font-semibold text-[#354638]">Need local guidance?</p>
              <p className="mt-1 text-[11px] leading-5 text-[#82877c]">Start with a neighbourhood and refine your requirements to build a focused shortlist.</p>
            </div>
          </aside>

          <div className="min-w-0">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-[330px] animate-pulse border border-[#e7e2d7] bg-white" />)}</div>
            ) : filteredListings.length === 0 ? (
              <div className="border border-dashed border-[#d6cebd] bg-white px-6 py-16 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#e7e0d2] bg-[#faf8f2] font-serif text-2xl text-[#8b7047]">⌕</span>
                <h3 className="mt-5 font-serif text-2xl font-semibold text-[#2c3c31]">No properties found</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#82877d]">We could not find a match for these requirements. Try a nearby locality, a wider budget or fewer filters.</p>
                <button onClick={clearFilters} className="mt-6 border border-[#304b37] bg-[#304b37] px-5 py-3 text-xs font-semibold text-white transition hover:bg-[#3e6047]">Clear all filters</button>
              </div>
            ) : (
              <>
                <div className={viewMode === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-4 grid-cols-1"}>
                  {visibleListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
                </div>
                {pageCount > 1 && <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5dfd2] pt-5">
                  <p className="text-xs text-[#858a80]">Page {pageNumber} of {pageCount}</p>
                  <div className="flex items-center gap-1">
                    <button disabled={pageNumber === 1} onClick={() => setPageNumber((page) => Math.max(1, page - 1))} className="border border-[#ded8ca] bg-white px-3 py-2 text-xs font-semibold text-[#566357] disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
                    {Array.from({ length: pageCount }, (_, index) => index + 1).slice(Math.max(0, pageNumber - 3), Math.min(pageCount, pageNumber + 2)).map((page) => <button key={page} onClick={() => setPageNumber(page)} className={`min-w-9 border px-3 py-2 text-xs font-semibold ${pageNumber === page ? "border-[#304b37] bg-[#304b37] text-white" : "border-[#ded8ca] bg-white text-[#566357]"}`}>{page}</button>)}
                    <button disabled={pageNumber === pageCount} onClick={() => setPageNumber((page) => Math.min(pageCount, page + 1))} className="border border-[#ded8ca] bg-white px-3 py-2 text-xs font-semibold text-[#566357] disabled:cursor-not-allowed disabled:opacity-40">Next</button>
                  </div>
                </div>}
              </>
            )}
          </div>
        </div>
      </section>
      <footer className="border-t border-[#e5dfd2] bg-[#fffdf8] py-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-2 px-5 text-[11px] text-[#92958b] sm:px-8 lg:px-10">
          <span>GoDeels · Property discovery for the western suburbs</span>
          <span>Search listings and compare your shortlist</span>
        </div>
      </footer>
    </main>
  );
}
