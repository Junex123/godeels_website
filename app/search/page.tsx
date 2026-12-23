"use client";

import { useEffect, useMemo, useState } from "react";
import ListingCard from "@/components/listings/ListingCard";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import { Listing } from "@/types/listing";
import { Tables } from "@/types/supabase";

type SearchMode = "Buy" | "Rent" | "New projects" | "Commercial";
const modes: SearchMode[] = ["Buy", "Rent", "New projects", "Commercial"];

const budgets = [
  { value: "any", label: "Any budget", min: 0, max: Infinity },
  { value: "under-25", label: "Under ₹25 lakh", min: 0, max: 2500000 },
  { value: "25-50", label: "₹25–50 lakh", min: 2500000, max: 5000000 },
  { value: "50-75", label: "₹50–75 lakh", min: 5000000, max: 7500000 },
  { value: "75-100", label: "₹75 lakh–1 crore", min: 7500000, max: 10000000 },
  { value: "100-plus", label: "Above ₹1 crore", min: 10000000, max: Infinity },
];

const propertyTypes = [
  { value: "any", label: "All property types", terms: [] },
  { value: "apartment", label: "Apartments & flats", terms: ["apartment", "flat", "1 bhk", "2 bhk", "3 bhk"] },
  { value: "house", label: "Independent homes", terms: ["house", "bungalow", "villa", "independent"] },
  { value: "plot", label: "Plots & land", terms: ["plot", "land"] },
  { value: "commercial", label: "Commercial", terms: ["commercial", "office", "shop", "warehouse"] },
];

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function SearchPage() {
  const [mode, setMode] = useState<SearchMode>("Buy");
  const [searchTerm, setSearchTerm] = useState("");
  const [budgetFilter, setBudgetFilter] = useState("any");
  const [propertyType, setPropertyType] = useState("any");
  const [bedroomFilter, setBedroomFilter] = useState("any");
  const [bathroomFilter, setBathroomFilter] = useState("any");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortOption, setSortOption] = useState("newest");
  const [databaseListings, setDatabaseListings] = useState<Tables<"listings">[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const intent = params.get("intent");
    const location = params.get("location");
    const budget = params.get("budget");
    const type = params.get("type");

    if (intent) {
      const matchedMode = modes.find((item) => item.toLowerCase().replace(" ", "-") === intent);
      if (matchedMode) setMode(matchedMode);
    }
    if (location) setSearchTerm(location);
    if (budget) {
      const normalizedBudget = budget.toLowerCase().replaceAll(" ", "");
      const matchedBudget = budgets.find((item) => item.label.toLowerCase().replaceAll(" ", "") === normalizedBudget);
      if (matchedBudget) setBudgetFilter(matchedBudget.value);
    }
    if (type) {
      const typeAliases: Record<string, string> = { apartment: "apartment", "independent house": "house", house: "house", plot: "plot", commercial: "commercial" };\n      const matchedType = propertyTypes.find((item) => item.value === (typeAliases[type.toLowerCase()] ?? type.toLowerCase()) || item.label.toLowerCase() === type.toLowerCase());
      if (matchedType) setPropertyType(matchedType.value);
    }

    let active = true;
    async function loadListings() {
      try {
        const listings = await fetchListings();
        if (active) setDatabaseListings(listings);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadListings();
    return () => { active = false; };
  }, []);

  const filteredListings = useMemo(() => {
    let results: Listing[] = databaseListings.map(normalizeListing);
    const query = searchTerm.trim().toLowerCase();
    if (query) {
      results = results.filter((listing) =>
        [listing.title, listing.city, listing.neighborhood].some((value) => value.toLowerCase().includes(query))
      );
    }

    const selectedBudget = budgets.find((item) => item.value === budgetFilter) ?? budgets[0];
    if (budgetFilter !== "any") {
      results = results.filter((listing) => listing.price >= selectedBudget.min && listing.price <= selectedBudget.max);
    }

    const selectedType = propertyTypes.find((item) => item.value === propertyType);
    if (selectedType && selectedType.terms.length) {
      results = results.filter((listing) => {
        const text = listing.title.toLowerCase();
        return selectedType.terms.some((term) => text.includes(term));
      });
    }

    if (bedroomFilter !== "any") {
      results = results.filter((listing) => bedroomFilter === "3+" ? listing.bedrooms >= 3 : listing.bedrooms === Number(bedroomFilter));
    }
    if (bathroomFilter !== "any") {
      results = results.filter((listing) => bathroomFilter === "3+" ? listing.bathrooms >= 3 : listing.bathrooms === Number(bathroomFilter));
    }
    if (verifiedOnly) results = results.filter((listing) => listing.verified);

    if (sortOption === "price-low") results.sort((a, b) => a.price - b.price);
    else if (sortOption === "price-high") results.sort((a, b) => b.price - a.price);
    else if (sortOption === "area") results.sort((a, b) => b.sqft - a.sqft);

    return results;
  }, [databaseListings, searchTerm, budgetFilter, propertyType, bedroomFilter, bathroomFilter, verifiedOnly, sortOption]);

  const activeFilterCount = [
    searchTerm.trim() !== "",
    budgetFilter !== "any",
    propertyType !== "any",
    bedroomFilter !== "any",
    bathroomFilter !== "any",
    verifiedOnly,
  ].filter(Boolean).length;

  function clearFilters() {
    setSearchTerm("");
    setBudgetFilter("any");
    setPropertyType("any");
    setBedroomFilter("any");
    setBathroomFilter("any");
    setVerifiedOnly(false);
  }

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-[#18231f]">
      <section className="bg-[#10251f] px-5 pb-9 pt-12 text-white sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c4d5b5]">GoDeels property search</p>
          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">Find a property that fits.</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">Explore homes and spaces across Vasai, Virar, Nalasopara, Naigaon and nearby areas.</p>
            </div>
            <p className="text-sm text-white/60">A better search. A clearer next step.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Property intent">
            {modes.map((item) => (
              <button key={item} type="button" role="tab" aria-selected={mode === item} onClick={() => setMode(item)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${mode === item ? "bg-[#c5dfa9] text-[#17251d]" : "border border-white/20 bg-white/5 text-white/75 hover:bg-white/10"}`}>
                {item}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-2 rounded-2xl bg-white p-3 text-[#18231f] shadow-xl sm:grid-cols-[1.6fr_1fr_1fr_auto] sm:items-center">
            <label className="flex min-w-0 flex-col px-3 py-2 sm:border-r sm:border-[#e7e9e4]">
              <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a837d]">Location or keyword</span>
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search area, landmark or property" className="w-full border-0 bg-transparent p-0 text-sm font-medium outline-none placeholder:font-normal placeholder:text-[#9aa19c] focus:ring-0" />
            </label>
            <label className="flex flex-col px-3 py-2 sm:border-r sm:border-[#e7e9e4]">
              <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a837d]">Budget</span>
              <select value={budgetFilter} onChange={(event) => setBudgetFilter(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-medium outline-none focus:ring-0">
                {budgets.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="flex flex-col px-3 py-2">
              <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a837d]">Property type</span>
              <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-medium outline-none focus:ring-0">
                {propertyTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <button type="button" onClick={() => document.getElementById("property-results")?.scrollIntoView({ behavior: "smooth" })} className="rounded-xl bg-[#b8d69a] px-7 py-4 text-sm font-bold text-[#17251d] transition hover:bg-[#c8e3ad]">Show properties →</button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
            <span className="mr-1 font-semibold text-white/80">Popular:</span>
            {["Vasai", "Virar", "Nalasopara", "Naigaon"].map((place) => <button key={place} onClick={() => setSearchTerm(place)} className="rounded-full border border-white/15 px-3 py-1.5 transition hover:border-white/40 hover:text-white">{place}</button>)}
          </div>
        </div>
      </section>

      <section id="property-results" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#78866f]">{mode} properties</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">Explore available properties</h2>
            <p className="mt-1 text-sm text-[#7d867e]">{loading ? "Loading listings…" : `${filteredListings.length} properties match your search`}</p>
          </div>
          <label className="flex items-center gap-3 text-sm text-[#69746b]">
            Sort by
            <select value={sortOption} onChange={(event) => setSortOption(event.target.value)} className="rounded-xl border border-[#dfe4da] bg-white px-4 py-3 font-medium text-[#26352b] outline-none focus:border-[#91a984]">
              <option value="newest">Recently added</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="area">Largest area</option>
            </select>
          </label>
        </div>

        <div className="grid gap-7 lg:grid-cols-[250px_1fr]">
          <aside className="h-fit rounded-2xl border border-[#e4e8df] bg-white p-5 shadow-[0_12px_35px_-28px_rgba(24,35,31,.25)] lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={clearFilters} className="text-xs font-semibold text-[#55704e] hover:underline">Clear all</button>
            </div>
            <p className="mt-1 text-xs text-[#929a92]">{activeFilterCount} filters applied</p>
            <div className="mt-6 space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#4d5b50]">Bedrooms</span>
                <select value={bedroomFilter} onChange={(event) => setBedroomFilter(event.target.value)} className="w-full rounded-xl border border-[#e2e6de] bg-[#fbfcfa] px-3 py-3 text-sm outline-none focus:border-[#91a984]">
                  <option value="any">Any BHK</option><option value="1">1 BHK</option><option value="2">2 BHK</option><option value="3+">3+ BHK</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#4d5b50]">Bathrooms</span>
                <select value={bathroomFilter} onChange={(event) => setBathroomFilter(event.target.value)} className="w-full rounded-xl border border-[#e2e6de] bg-[#fbfcfa] px-3 py-3 text-sm outline-none focus:border-[#91a984]">
                  <option value="any">Any</option><option value="1">1 bathroom</option><option value="2">2 bathrooms</option><option value="3+">3+ bathrooms</option>
                </select>
              </label>
              <div className="border-t border-[#edf0e9] pt-5">
                <p className="mb-3 text-sm font-medium text-[#4d5b50]">Listing quality</p>
                <label className="flex cursor-pointer items-center gap-3 text-sm text-[#657067]">
                  <input type="checkbox" checked={verifiedOnly} onChange={(event) => setVerifiedOnly(event.target.checked)} className="h-4 w-4 accent-[#55704e]" />
                  Verified listings only
                </label>
              </div>
              <div className="rounded-xl bg-[#f1f5ed] p-4">
                <p className="text-sm font-semibold text-[#354a37]">Need a little help?</p>
                <p className="mt-1 text-xs leading-5 text-[#748071]">Start with a locality or budget. You can refine your shortlist as you go.</p>
              </div>
            </div>
          </aside>

          <div>
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[360px] animate-pulse rounded-2xl bg-[#e9ede6]" />)}</div>
            ) : filteredListings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#d6ded1] bg-white px-6 py-16 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eff3e9] text-2xl text-[#61775a]">⌕</span>
                <h3 className="mt-5 text-xl font-semibold text-[#26352b]">No matching properties yet</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7d867e]">Try a nearby locality, increase your budget or remove a filter to see more results.</p>
                <button onClick={clearFilters} className="mt-6 rounded-xl bg-[#203b2e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#31533f]">Clear filters</button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredListings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
