"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import type { Listing } from "@/types/listing";

type SearchMode = "Buy" | "Rent" | "New projects" | "Commercial";
const modes: SearchMode[] = ["Buy", "Rent", "New projects", "Commercial"];

const regions = [
  { name: "South Mumbai", note: "Heritage addresses & city living", query: "South Mumbai", image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1000&q=85", number: "01" },
  { name: "Western Suburbs", note: "A connected life along the coast", query: "Western Suburbs Mumbai", image: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1000&q=85", number: "02" },
  { name: "Thane", note: "Space, growth & new communities", query: "Thane", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85", number: "03" },
  { name: "Navi Mumbai", note: "Planned neighbourhoods & opportunity", query: "Navi Mumbai", image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1000&q=85", number: "04" },
  { name: "Vasai–Virar", note: "More room for the next chapter", query: "Vasai Virar", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85", number: "05" },
];

const propertyPaths = [
  { title: "Apartments", description: "The right layout, in the right neighbourhood.", type: "apartment", icon: "▦" },
  { title: "Independent homes", description: "More privacy. More room to make your own.", type: "house", icon: "⌂" },
  { title: "Plots & land", description: "Find the ground for what comes next.", type: "plot", icon: "▧" },
  { title: "Commercial", description: "Spaces for businesses, ideas and investment.", type: "commercial", icon: "▥" },
];

const tools = [
  { title: "Compare properties", description: "Put your shortlist side by side. Compare price, space and the details that matter.", href: "/compare", icon: "⇄", link: "Open comparison" },
  { title: "Your saved shortlist", description: "Keep interesting homes together and return when you are ready.", href: "/saved", icon: "♡", link: "View saved homes" },
  { title: "Find with more clarity", description: "Use filters and property details to narrow a broad search into a useful shortlist.", href: "/search", icon: "⌕", link: "Explore search" },
];

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

function formatPrice(price: number) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(price % 10000000 === 0 ? 0 : 2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(price % 100000 === 0 ? 0 : 1)} L`;
  return `₹${price.toLocaleString("en-IN")}`;
}

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<SearchMode>("Buy");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("any");
  const [propertyType, setPropertyType] = useState("any");
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFeatured() {
      try {
        const rows = await fetchListings();
        if (active) setFeatured(rows.slice(0, 3).map(normalizeListing));
      } catch (error) {
        console.error("Unable to load homepage listings", error);
      } finally {
        if (active) setListingsLoading(false);
      }
    }
    loadFeatured();
    return () => { active = false; };
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("intent", mode.toLowerCase().replace(" ", "-"));
    if (location.trim()) params.set("location", location.trim());
    if (budget !== "any") params.set("budget", budget);
    if (propertyType !== "any") params.set("type", propertyType);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f3ee] text-[#171d22]">
      <section className="relative isolate min-h-[760px] overflow-hidden bg-[#101820] text-white sm:min-h-[790px]">
        <div className="absolute inset-0 -z-20 bg-cover bg-[center_42%]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=2400&q=90')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101820]/95 via-[#101820]/78 to-[#101820]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101820]/80 via-transparent to-[#101820]/20" />
        <div className="mx-auto flex max-w-7xl flex-col px-5 pb-14 pt-16 sm:px-8 sm:pt-24 lg:px-10 lg:pt-28">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/85 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#f16a50]" />
              A new perspective on property
            </div>
            <h1 className="max-w-4xl text-[clamp(3.4rem,8vw,7.2rem)] font-semibold leading-[.91] tracking-[-.075em]">
              Mumbai.
              <br />
              <span className="font-normal italic text-[#ff765d]">Find your place in it.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Discover homes, spaces and opportunities across the Mumbai Metropolitan Region. Search with purpose. Move with confidence.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }} className="mt-12 w-full max-w-5xl">
            <div className="flex flex-wrap gap-1.5">
              {modes.map((item) => (
                <button key={item} type="button" onClick={() => setMode(item)} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition ${mode === item ? "bg-white text-[#172027]" : "border border-white/15 bg-[#17232d]/75 text-white/80 hover:bg-white/15"}`}>
                  {item}
                </button>
              ))}
            </div>
            <form onSubmit={handleSearch} className="grid gap-2 rounded-b-2xl rounded-tr-2xl bg-white p-3 text-[#172027] shadow-[0_28px_90px_-30px_rgba(0,0,0,.65)] sm:grid-cols-[1.55fr_1fr_1fr_auto] sm:items-center sm:gap-0 sm:p-2">
              <label className="flex min-w-0 flex-col px-3 py-2 sm:border-r sm:border-[#e6e7e4]">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#858b8d]">Where</span>
                <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, neighbourhood, landmark or project" className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-[#172027] outline-none placeholder:font-normal placeholder:text-[#a0a5a5] focus:ring-0" />
              </label>
              <label className="flex flex-col px-3 py-2 sm:border-r sm:border-[#e6e7e4]">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#858b8d]">Budget</span>
                <select value={budget} onChange={(event) => setBudget(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-[#172027] outline-none focus:ring-0">
                  <option value="any">Any budget</option>
                  <option value="under-25">Under ₹25 lakh</option>
                  <option value="25-50">₹25–50 lakh</option>
                  <option value="50-75">₹50–75 lakh</option>
                  <option value="75-100">₹75 lakh–1 crore</option>
                  <option value="100-plus">Above ₹1 crore</option>
                </select>
              </label>
              <label className="flex flex-col px-3 py-2">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#858b8d]">Property</span>
                <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-[#172027] outline-none focus:ring-0">
                  <option value="any">All property types</option>
                  <option value="apartment">Flat / Apartment</option>
                  <option value="house">Independent home</option>
                  <option value="plot">Plot / Land</option>
                  <option value="commercial">Commercial</option>
                </select>
              </label>
              <button type="submit" className="flex items-center justify-center gap-3 rounded-xl bg-[#ed634b] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#d94f39] sm:py-5">
                Search properties <Arrow />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/75">
              <span className="font-bold text-white">Popular starting points</span>
              {["Bandra", "Andheri", "Thane", "Navi Mumbai", "Vasai–Virar"].map((place) => (
                <button key={place} type="button" onClick={() => setLocation(place)} className="border-b border-white/30 pb-0.5 transition hover:border-[#ff765d] hover:text-white">{place}</button>
              ))}
            </div>
          </motion.div>
          <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/20 pt-6 text-[10px] font-bold uppercase tracking-[.16em] text-white/55">
            <span className="text-white/90">One marketplace</span><span>Homes</span><span>New developments</span><span>Commercial spaces</span><span>Property discovery</span>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-12 right-10 hidden max-w-[190px] rotate-[-4deg] rounded-2xl border border-white/25 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-xl xl:block">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-white/60">The city is yours</p>
          <p className="mt-2 text-xl font-semibold leading-tight">Make your next move a considered one.</p>
        </div>
      </section>

      <section className="border-b border-[#e7e3dc] bg-[#fffefa]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 sm:grid-cols-4 sm:px-8 lg:px-10">
          {[
            ["01", "Discover", "Search across the city"],
            ["02", "Evaluate", "Compare what matters"],
            ["03", "Shortlist", "Keep options in reach"],
            ["04", "Connect", "Take the next step"],
          ].map(([number, title, detail]) => (
            <div key={number} className="flex gap-3 border-[#e9e5de] py-5 sm:border-r sm:px-5 sm:last:border-r-0">
              <span className="pt-1 text-[10px] font-bold tracking-widest text-[#ed634b]">{number}</span>
              <div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs text-[#858987]">{detail}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Find the right kind of space</p>
            <h2 className="max-w-2xl text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-5xl">A city of possibilities.<br /><span className="font-normal text-[#777d7d]">A space that fits yours.</span></h2>
          </div>
          <Link href="/search" className="inline-flex items-center gap-2 text-sm font-bold text-[#222d34] transition hover:gap-3">Explore all properties <Arrow /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {propertyPaths.map((item, index) => (
            <Link key={item.type} href={`/search?type=${item.type}`} className="group relative min-h-[230px] overflow-hidden rounded-2xl border border-[#e7e3dc] bg-[#fffefa] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#edb0a4] hover:shadow-[0_22px_55px_-35px_rgba(24,30,34,.3)]">
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f9e8e3] text-2xl text-[#dc5c45]">{item.icon}</span>
                <span className="text-xs font-semibold text-[#b5b5af]">0{index + 1}</span>
              </div>
              <h3 className="mt-9 text-lg font-bold tracking-tight">{item.title}</h3>
              <p className="mt-2 max-w-[230px] text-sm leading-6 text-[#7e8583]">{item.description}</p>
              <span className="absolute bottom-6 right-6 flex h-9 w-9 items-center justify-center rounded-full border border-[#e8e3dc] text-[#29343a] transition group-hover:border-[#ed634b] group-hover:bg-[#ed634b] group-hover:text-white"><Arrow diagonal /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#ebe8e1] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Explore the metropolitan region</p>
              <h2 className="text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-5xl">Different neighbourhoods.<br /><span className="font-normal text-[#777d7d]">One connected city.</span></h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-[#69716f]">Explore the character of Mumbai and its wider metropolitan region. Search by the places that make sense for your life.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {regions.map((region, index) => (
              <Link key={region.name} href={`/search?location=${encodeURIComponent(region.query)}`} className={`group relative min-h-[280px] overflow-hidden rounded-2xl bg-[#202a30] ${index === 0 || index === 4 ? "lg:col-span-2" : "lg:col-span-1"}`}>
                <img src={region.image} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/90 via-[#101820]/15 to-[#101820]/5" />
                <span className="absolute left-5 top-5 rounded-full border border-white/35 bg-black/15 px-3 py-1.5 text-[10px] font-bold tracking-widest text-white backdrop-blur">{region.number}</span>
                <div className="absolute inset-x-5 bottom-5 text-white">
                  <h3 className="text-xl font-bold tracking-tight">{region.name}</h3>
                  <p className="mt-1 text-xs leading-5 text-white/75">{region.note}</p>
                  <span className="mt-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/55 transition group-hover:border-white group-hover:bg-white group-hover:text-[#172027]"><Arrow diagonal /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">A closer look</p>
            <h2 className="text-3xl font-semibold tracking-[-.055em] sm:text-5xl">Properties worth a look.</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#737b79]">A live selection from properties currently listed on GoDeels.</p>
          </div>
          <Link href="/search" className="inline-flex items-center gap-2 text-sm font-bold text-[#222d34] transition hover:gap-3">View all listings <Arrow /></Link>
        </div>
        {listingsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[330px] animate-pulse rounded-2xl bg-[#e9e6df]" />)}</div>
        ) : featured.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((listing) => (
              <Link key={listing.id} href={`/listing/${listing.id}`} className="group overflow-hidden rounded-2xl border border-[#e7e3dc] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_55px_-35px_rgba(24,30,34,.35)]">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#e9e6df]">
                  {listing.image ? <img src={listing.image} alt={listing.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-sm text-[#858b87]">Image coming soon</div>}
                  {listing.verified && <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-[#294a39]">✓ Verified listing</span>}
                  <span className="absolute bottom-4 left-4 rounded-full bg-[#101820]/80 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">GoDeels selection</span>
                </div>
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><h3 className="truncate text-base font-bold text-[#202a30]">{listing.title}</h3><p className="mt-1 truncate text-xs text-[#858b87]">{listing.neighborhood}, {listing.city}</p></div>
                    <span className="shrink-0 text-base font-bold text-[#ed634b]">{formatPrice(listing.price)}</span>
                  </div>
                  <div className="mt-4 flex gap-3 border-t border-[#efede8] pt-4 text-xs text-[#68716e]"><span>{listing.bedrooms} BHK</span><span>·</span><span>{listing.bathrooms} bath</span><span>·</span><span>{listing.sqft.toLocaleString("en-IN")} sq.ft.</span></div>
                  <div className="mt-4 flex items-center justify-between text-xs font-bold"><span className="text-[#7d8581]">View property details</span><span className="text-[#ed634b] transition group-hover:translate-x-1"><Arrow /></span></div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d8d3ca] bg-[#fffefa] px-6 py-12 text-center">
            <p className="text-lg font-bold text-[#202a30]">Your next find starts here.</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#7b827f]">New properties are being added. Explore the marketplace or create a listing to get started.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3"><Link href="/search" className="rounded-xl bg-[#ed634b] px-5 py-3 text-sm font-bold text-white">Explore properties</Link><Link href="/post-listing" className="rounded-xl border border-[#ded9d0] px-5 py-3 text-sm font-bold text-[#29343a]">List a property</Link></div>
          </div>
        )}
      </section>

      <section className="border-y border-[#e8e3da] bg-[#fffefa] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 max-w-2xl">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Make a better-informed move</p>
            <h2 className="text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-5xl">More than a search.<br /><span className="font-normal text-[#777d7d]">A better way to decide.</span></h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {tools.map((tool, index) => (
              <Link key={tool.title} href={tool.href} className="group rounded-2xl border border-[#e9e5de] bg-[#f8f6f1] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#edb0a4] hover:bg-white hover:shadow-lg">
                <div className="flex items-start justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f9e8e3] text-2xl text-[#dc5c45]">{tool.icon}</span><span className="text-xs font-bold text-[#b5b5af]">0{index + 1}</span></div>
                <h3 className="mt-8 text-xl font-bold tracking-tight">{tool.title}</h3>
                <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#737b79]">{tool.description}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#202a30] transition group-hover:gap-3">{tool.link} <Arrow /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[1fr_.9fr] lg:items-center lg:gap-20 lg:px-10 lg:py-24">
        <div className="relative min-h-[430px] overflow-hidden rounded-[26px] bg-[#d8d3ca]">
          <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=90" alt="Contemporary residential architecture" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/65 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/30 bg-white/95 p-5 text-[#202a30] shadow-xl backdrop-blur">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#ed634b]">For owners, agents & developers</p>
            <p className="mt-2 text-xl font-bold tracking-tight">Put your property in the picture.</p>
            <p className="mt-1 text-sm text-[#737b79]">Create a listing and manage incoming enquiries in one place.</p>
          </div>
        </div>
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">List with GoDeels</p>
          <h2 className="text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-5xl">The right buyer or tenant could be one search away.</h2>
          <p className="mt-5 max-w-xl text-sm leading-7 text-[#737b79]">Bring your property details, photos and enquiries together. Keep your listing organised and make it easier for interested people to take the next step.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/post-listing" className="inline-flex items-center gap-3 rounded-xl bg-[#ed634b] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#d94f39]">Post a property <Arrow /></Link>
            <Link href="/my-listings" className="inline-flex items-center gap-3 rounded-xl border border-[#d9d4cb] px-6 py-4 text-sm font-bold text-[#263138] transition hover:bg-white">Manage listings <Arrow /></Link>
          </div>
        </div>
      </section>

      <section className="mx-5 mb-16 overflow-hidden rounded-[28px] bg-[#101820] text-white sm:mx-8 lg:mx-auto lg:mb-24 lg:max-w-7xl">
        <div className="relative px-7 py-14 sm:px-12 sm:py-16 lg:px-20 lg:py-20">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-4 -top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="relative z-10 max-w-2xl">
            <p className="mb-4 text-[10px] font-bold uppercase tracking-[.22em] text-[#ff765d]">Your next move starts here</p>
            <h2 className="text-3xl font-semibold leading-[1.02] tracking-[-.055em] sm:text-5xl">Find the place that moves you forward.</h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/65">Explore the city, compare your options and take your next property decision one step at a time.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/search" className="inline-flex items-center gap-3 rounded-xl bg-[#ed634b] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#d94f39]">Explore properties <Arrow /></Link>
              <Link href="/post-listing" className="inline-flex items-center gap-3 rounded-xl border border-white/25 px-6 py-4 text-sm font-bold text-white transition hover:bg-white/10">List your property <Arrow /></Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e6e1d8] bg-[#f5f3ee]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-10">
          <div><Link href="/" className="text-2xl font-black tracking-[-.06em] text-[#172027]">GoDeels<span className="text-[#ed634b]">.</span></Link><p className="mt-3 max-w-xs text-sm leading-6 text-[#7b827f]">A clearer way to discover property across Mumbai and its metropolitan region.</p></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#29343a]">Discover</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#747c79]"><Link href="/search?intent=buy" className="hover:text-[#ed634b]">Buy property</Link><Link href="/search?intent=rent" className="hover:text-[#ed634b]">Rent a home</Link><Link href="/search?intent=new-projects" className="hover:text-[#ed634b]">New projects</Link><Link href="/search?intent=commercial" className="hover:text-[#ed634b]">Commercial spaces</Link></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#29343a]">Your GoDeels</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#747c79]"><Link href="/saved" className="hover:text-[#ed634b]">Saved properties</Link><Link href="/compare" className="hover:text-[#ed634b]">Compare homes</Link><Link href="/inquiries" className="hover:text-[#ed634b]">Your enquiries</Link><Link href="/my-listings" className="hover:text-[#ed634b]">Manage listings</Link></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#29343a]">For property owners</p><div className="mt-4 flex flex-col gap-3 text-sm text-[#747c79]"><Link href="/post-listing" className="hover:text-[#ed634b]">Post a property</Link><Link href="/signin" className="hover:text-[#ed634b]">Sign in</Link><Link href="/signup" className="hover:text-[#ed634b]">Create account</Link></div></div>
        </div>
        <div className="border-t border-[#e6e1d8] px-5 py-5 text-center text-xs text-[#8b918d]">© {new Date().getFullYear()} GoDeels. Property discovery, rethought.</div>
      </footer>
    </main>
  );
}
