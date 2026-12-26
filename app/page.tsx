"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { fetchListings } from "@/lib/supabase-listings";
import { normalizeListing } from "@/lib/normalizeListing";
import type { Listing } from "@/types/listing";

type SearchMode = "Buy" | "Rent" | "New projects" | "Commercial";
const modes: SearchMode[] = ["Buy", "Rent", "New projects", "Commercial"];

const regions = [
  { name: "Vasai–Virar", note: "More room for the next chapter", query: "Vasai Virar", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=85", places: ["Vasai East", "Vasai West", "Naigaon", "Nalasopara East", "Nalasopara West", "Virar East", "Virar West"] },
  { name: "Western Suburbs", note: "Coastal neighbourhoods & city connections", query: "Western Suburbs Mumbai", image: "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=1600&q=85", places: ["Bhayandar", "Mira Road", "Dahisar", "Borivali", "Kandivali", "Malad", "Goregaon", "Andheri"] },
  { name: "Thane", note: "Established communities & new spaces", query: "Thane", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85", places: ["Thane West", "Thane East", "Majiwada", "Ghodbunder Road", "Kolshet"] },
  { name: "Navi Mumbai", note: "Planned neighbourhoods & opportunity", query: "Navi Mumbai", image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1600&q=85", places: ["Vashi", "Nerul", "Seawoods", "Belapur", "Kharghar", "Panvel"] },
  { name: "South Mumbai", note: "Heritage addresses & city living", query: "South Mumbai", image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1600&q=85", places: ["Colaba", "Fort", "Churchgate", "Marine Lines", "Malabar Hill", "Worli"] },
];

const propertyPaths = [
  { title: "Apartments & flats", description: "Explore 1, 2, 3 BHK homes and more.", type: "apartment", icon: "▦", detail: "From compact city homes to spacious family apartments." },
  { title: "Independent homes", description: "Villas, bungalows and standalone homes.", type: "house", icon: "⌂", detail: "More privacy, flexibility and room to grow." },
  { title: "Plots & land", description: "Find land for your next project.", type: "plot", icon: "▧", detail: "Explore residential plots and land opportunities." },
  { title: "Commercial spaces", description: "Offices, shops and business spaces.", type: "commercial", icon: "▥", detail: "Spaces for businesses, ideas and investment." },
];

const budgets = [
  { label: "Under ₹25 lakh", value: "Under ₹25 lakh" },
  { label: "₹25–50 lakh", value: "₹25–50 lakh" },
  { label: "₹50–75 lakh", value: "₹50–75 lakh" },
  { label: "₹75 lakh–1 crore", value: "₹75 lakh–1 crore" },
  { label: "Above ₹1 crore", value: "Above ₹1 crore" },
];

const tools = [
  { title: "Affordability calculator", description: "Estimate monthly EMI, loan amount and upfront cash before you shortlist.", href: "/affordability", icon: "₹", link: "Calculate affordability" },
  { title: "Market price check", description: "Compare an asking rate with a locality benchmark you trust.", href: "/market-insights", icon: "⌁", link: "Compare a price" },
  { title: "Compare properties", description: "Put shortlisted homes side by side and weigh price, space and features.", href: "/compare", icon: "⇄", link: "Open comparison" },
  { title: "Save your shortlist", description: "Keep promising properties together and return to them at any time.", href: "/saved", icon: "♡", link: "View saved homes" },
  { title: "Manage enquiries", description: "Keep track of property conversations and the next steps in your search.", href: "/inquiries", icon: "✉", link: "View enquiries" },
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
  const reduceMotion = useReducedMotion();
  const [mode, setMode] = useState<SearchMode>("Buy");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("Any budget");
  const [propertyType, setPropertyType] = useState("any");
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState(0);
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "verified">("all");
  const [homePrice, setHomePrice] = useState(4500000);
  const [downPayment, setDownPayment] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanYears, setLoanYears] = useState(20);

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

  const loanPrincipal = homePrice * (1 - downPayment / 100);
  const monthlyRate = interestRate / 1200;
  const totalMonths = loanYears * 12;
  const estimatedEmi = monthlyRate === 0 ? loanPrincipal / totalMonths : loanPrincipal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths) / (Math.pow(1 + monthlyRate, totalMonths) - 1);
  const visibleFeatured = featuredFilter === "verified" ? featured.filter((listing) => listing.verified) : featured;

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("intent", mode.toLowerCase().replace(" ", "-"));
    if (location.trim()) params.set("location", location.trim());
    if (budget !== "Any budget") params.set("budget", budget);
    if (propertyType !== "any") params.set("type", propertyType);
    router.push(`/search?${params.toString()}`);
  }

  function searchFor(next: Partial<{ intent: SearchMode; location: string; budget: string; type: string; bedrooms: string }>) {
    const params = new URLSearchParams();
    params.set("intent", (next.intent ?? mode).toLowerCase().replace(" ", "-"));
    if (next.location) params.set("location", next.location);
    if (next.budget && next.budget !== "Any budget") params.set("budget", next.budget);
    if (next.type && next.type !== "any") params.set("type", next.type);
    if (next.bedrooms) params.set("bedrooms", next.bedrooms);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f3ee] text-[#171d22]">
      <section className="relative isolate overflow-hidden bg-[#101820] text-white">
        <div className="absolute inset-0 -z-20 bg-cover bg-[center_42%]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=2400&q=90')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101820]/95 via-[#101820]/78 to-[#101820]/25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101820]/85 via-transparent to-[#101820]/20" />
        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1.05fr_.95fr] lg:items-end lg:gap-12 lg:px-10 lg:pb-16 lg:pt-24">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/85 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#f16a50]" /> A new perspective on property
            </div>
            <h1 className="max-w-3xl text-[clamp(3.25rem,7vw,6.7rem)] font-semibold leading-[.9] tracking-[-.075em]">
              Mumbai.<br /><span className="font-normal italic text-[#ff765d]">Find your place in it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Discover homes, spaces and opportunities across the Mumbai Metropolitan Region. Search with purpose. Move with confidence.
            </p>
            <div className="mt-8 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-white/85">Homes for every stage</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-white/85">New developments</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-white/85">Commercial property</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }} className="w-full">
            <div className="mb-0 flex flex-wrap gap-1.5">
              {modes.map((item) => (
                <button key={item} type="button" onClick={() => setMode(item)} aria-pressed={mode === item} className={`rounded-t-xl px-4 py-3 text-sm font-semibold transition sm:px-5 ${mode === item ? "bg-white text-[#172027]" : "border border-white/15 bg-[#17232d]/75 text-white/80 hover:bg-white/15"}`}>
                  {item}
                </button>
              ))}
            </div>
            <form onSubmit={handleSearch} className="rounded-b-2xl rounded-tr-2xl bg-white p-3 text-[#172027] shadow-[0_28px_90px_-30px_rgba(0,0,0,.65)]">
              <label className="flex flex-col border-b border-[#ecebe7] px-3 py-3">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#858b8d]">Location or project</span>
                <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="City, neighbourhood, landmark..." className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-[#172027] outline-none placeholder:font-normal placeholder:text-[#a0a5a5] focus:ring-0" />
              </label>
              <div className="grid grid-cols-2">
                <label className="flex flex-col border-b border-r border-[#ecebe7] px-3 py-3">
                  <span className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#858b8d]">Budget</span>
                  <select value={budget} onChange={(event) => setBudget(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-[#172027] outline-none focus:ring-0">
                    <option>Any budget</option>{budgets.map((item) => <option key={item.value}>{item.value}</option>)}
                  </select>
                </label>
                <label className="flex flex-col border-b border-[#ecebe7] px-3 py-3">
                  <span className="mb-1 text-[10px] font-bold uppercase tracking-[.16em] text-[#858b8d]">Property type</span>
                  <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-semibold text-[#172027] outline-none focus:ring-0">
                    <option value="any">All types</option><option value="apartment">Apartment</option><option value="house">Independent home</option><option value="plot">Plot / land</option><option value="commercial">Commercial</option>
                  </select>
                </label>
              </div>
              <button type="submit" className="mt-3 flex w-full items-center justify-center gap-3 rounded-xl bg-[#ed634b] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#d94f39] focus:outline-none focus:ring-2 focus:ring-[#ed634b] focus:ring-offset-2">
                Search properties <Arrow />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/75">
              <span className="font-bold text-white">Popular searches</span>
              {["Bandra", "Andheri", "Thane", "Navi Mumbai", "Vasai–Virar"].map((place) => (
                <button key={place} type="button" onClick={() => setLocation(place)} className={`border-b pb-0.5 transition ${location === place ? "border-[#ff765d] text-[#ff907d]" : "border-white/30 hover:border-[#ff765d] hover:text-white"}`}>{place}</button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-white/70">
              <span className="font-bold uppercase tracking-[.13em] text-white/90">Near a station</span>
              {["Bhayandar", "Mira Road", "Vasai Road", "Naigaon", "Nalasopara", "Virar"].map((station) => <button key={station} type="button" onClick={() => setLocation(station)} className={`rounded-full border px-2.5 py-1 transition ${location === station ? "border-[#ff907d] bg-[#ed634b]/20 text-white" : "border-white/20 hover:border-[#ff907d] hover:text-white"}`}>{station}</button>)}
            </div>
          </motion.div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/20 px-5 py-5 text-[10px] font-bold uppercase tracking-[.16em] text-white/55 sm:px-8 lg:px-10">
          <span className="text-white/90">One marketplace</span><span>Homes</span><span>New developments</span><span>Commercial spaces</span><span>Property discovery</span>
        </div>
      </section>

      <motion.section className="border-b border-[#e7e3dc] bg-[#fffefa]" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 sm:grid-cols-4 sm:px-8 lg:px-10">
          {[
            ["01", "Discover", "Search across the city"],
            ["02", "Evaluate", "Compare what matters"],
            ["03", "Shortlist", "Keep options in reach"],
            ["04", "Connect", "Take the next step"],
          ].map(([number, title, detail]) => (
            <div key={number} className="flex gap-3 border-[#e9e5de] py-4 sm:border-r sm:px-5 sm:last:border-r-0">
              <span className="pt-1 text-[10px] font-bold tracking-widest text-[#ed634b]">{number}</span>
              <div><p className="text-sm font-bold">{title}</p><p className="mt-1 text-xs text-[#858987]">{detail}</p></div>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Browse by property</p><h2 className="text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-4xl">Start with the space you need.</h2></div>
          <Link href="/search" className="inline-flex items-center gap-2 text-sm font-bold text-[#222d34] transition hover:gap-3">Explore all properties <Arrow /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {propertyPaths.map((item, index) => (
            <Link key={item.type} href={`/search?type=${item.type}`} className="group relative overflow-hidden rounded-2xl border border-[#e7e3dc] bg-[#fffefa] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#edb0a4] hover:shadow-[0_18px_45px_-28px_rgba(24,30,34,.25)]">
              <div className="flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f9e8e3] text-2xl text-[#dc5c45]">{item.icon}</span><span className="text-[10px] font-bold tracking-widest text-[#b5b5af]">0{index + 1}</span></div>
              <h3 className="mt-5 text-base font-bold tracking-tight">{item.title}</h3>
              <p className="mt-1 text-xs font-medium text-[#5d6664]">{item.description}</p>
              <p className="mt-3 text-xs leading-5 text-[#8a908c]">{item.detail}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#dc5c45] transition group-hover:gap-3">Browse category <Arrow /></span>
            </Link>
          ))}
        </div>
      </motion.section>

      <motion.section className="border-y border-[#e8e3da] bg-[#ebe8e1] py-14 lg:py-16" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Search by budget</p><h2 className="text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-4xl">A clearer way to narrow it down.</h2></div>
            <p className="max-w-sm text-sm leading-6 text-[#69716f]">Choose a starting range. You can refine the results with more filters.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {budgets.map((item) => <button key={item.value} type="button" onClick={() => searchFor({ budget: item.value })} className="rounded-full border border-[#d8d1c6] bg-[#fffefa] px-4 py-2.5 text-sm font-semibold text-[#303a3e] transition hover:border-[#ed634b] hover:bg-[#ed634b] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#ed634b]">{item.label} <span className="ml-1 text-[#ed634b] group-hover:text-white">↗</span></button>)}
          </div>
        </div>
      </motion.section>

      <motion.section className="border-b border-[#e8e3da] bg-[#fffefa] py-9" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#ed634b]">Shortlist by size</p><h2 className="mt-1 text-xl font-semibold tracking-[-.04em] text-[#202a30]">How much space do you need?</h2></div>
          <div className="flex flex-wrap gap-2">
            {["1", "2", "3", "4+"].map((bedrooms) => <button key={bedrooms} type="button" onClick={() => searchFor({ bedrooms })} className="group min-w-[76px] rounded-xl border border-[#e4ded4] bg-[#f8f6f1] px-4 py-3 text-left transition hover:-translate-y-0.5 hover:border-[#edb0a4] hover:bg-[#fff1ed]"><span className="block text-lg font-bold text-[#263138]">{bedrooms}</span><span className="text-[10px] font-semibold uppercase tracking-wider text-[#858b87]">BHK homes</span></button>)}
            <button type="button" onClick={() => searchFor({})} className="rounded-xl border border-[#e4ded4] px-4 py-3 text-xs font-bold text-[#dc5c45] transition hover:border-[#ed634b] hover:bg-[#fff1ed]">All homes <Arrow /></button>
          </div>
        </div>
      </motion.section>

      <motion.section className="border-y border-[#e8e3da] bg-[#ebe8e1] py-12 lg:py-14" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-7 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
            <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Explore the metropolitan region</p><h2 className="text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-4xl">Where would you like to live?</h2></div>
            <p className="max-w-md text-sm leading-6 text-[#69716f]">Choose an area to discover its neighbourhoods and jump straight into property results.</p>
          </div>
          <div className="grid gap-3 lg:grid-cols-[280px_1fr]">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
              {regions.map((region, index) => <button key={region.name} type="button" onClick={() => setSelectedRegion(index)} aria-pressed={selectedRegion === index} className={`group flex min-h-[66px] items-center justify-between rounded-xl border px-4 py-3 text-left transition ${selectedRegion === index ? "border-[#1d382d] bg-[#1d382d] text-white shadow-lg" : "border-[#d9d3c9] bg-[#f8f6f1] text-[#263138] hover:border-[#a9b7ad] hover:bg-white"}`}><span><span className="block text-sm font-bold">{region.name}</span><span className={`mt-1 block text-[10px] ${selectedRegion === index ? "text-white/65" : "text-[#858b87]"}`}>{region.places.length} areas to explore</span></span><span className={`text-lg transition group-hover:translate-x-1 ${selectedRegion === index ? "text-[#ff8a73]" : "text-[#ed634b]"}`}>→</span></button>)}
            </div>
            <div className="grid overflow-hidden rounded-2xl border border-[#ded8ce] bg-[#fffefa] shadow-sm md:grid-cols-[.9fr_1.1fr]">
              <div className="relative min-h-[230px] overflow-hidden bg-[#202a30] md:min-h-[330px]">
                <img key={regions[selectedRegion].name} src={regions[selectedRegion].image} alt={regions[selectedRegion].name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/90 via-[#101820]/20 to-transparent" />
                <div className="absolute inset-x-5 bottom-5 text-white"><span className="rounded-full border border-white/35 bg-black/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest backdrop-blur">Region 0{selectedRegion + 1}</span><h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{regions[selectedRegion].name}</h3><p className="mt-1 max-w-sm text-sm text-white/80">{regions[selectedRegion].note}</p><Link href={`/search?location=${encodeURIComponent(regions[selectedRegion].query)}`} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#172027] transition hover:bg-[#ff765d] hover:text-white">Explore this region <Arrow /></Link></div>
              </div>
              <div className="flex flex-col justify-between p-5 sm:p-7">
                <div><div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#ed634b]">Popular neighbourhoods</p><h3 className="mt-1 text-xl font-bold tracking-tight text-[#202a30]">Explore by locality</h3></div><span className="rounded-full bg-[#f5eee7] px-3 py-1.5 text-[10px] font-bold text-[#a34e3d]">{regions[selectedRegion].places.length} locations</span></div>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">{regions[selectedRegion].places.map((place) => <Link key={place} href={`/search?location=${encodeURIComponent(place)}`} className="group flex items-center justify-between gap-2 rounded-lg border border-[#e9e5de] bg-[#faf9f6] px-3 py-3 text-xs font-semibold text-[#48524f] transition hover:border-[#edb0a4] hover:bg-[#fff1ed] hover:text-[#c6533e]"><span>{place}</span><span className="text-[#ed634b] opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100">↗</span></Link>)}</div>
                </div>
                <p className="mt-6 border-t border-[#eeeae3] pt-4 text-xs leading-5 text-[#858b87]">Select a locality to search properties in that area. Results depend on currently published GoDeels listings.</p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section className="bg-[#fffefa] py-14 lg:py-16" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Live from GoDeels</p><h2 className="text-3xl font-semibold tracking-[-.055em] sm:text-4xl">Properties worth a closer look.</h2><p className="mt-2 text-sm text-[#737b79]">A selection of properties currently available in the GoDeels database.</p></div>
            <Link href="/search" className="inline-flex items-center gap-2 text-sm font-bold text-[#222d34] transition hover:gap-3">View all listings <Arrow /></Link>
          </div>
          {!listingsLoading && featured.some((listing) => listing.verified) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setFeaturedFilter("all")} aria-pressed={featuredFilter === "all"} className={`rounded-full px-4 py-2 text-xs font-bold transition ${featuredFilter === "all" ? "bg-[#1d382d] text-white" : "border border-[#ded8ce] bg-white text-[#66706b] hover:border-[#a9b7ad]"}`}>Latest listings</button>
              <button type="button" onClick={() => setFeaturedFilter("verified")} aria-pressed={featuredFilter === "verified"} className={`rounded-full px-4 py-2 text-xs font-bold transition ${featuredFilter === "verified" ? "bg-[#1d382d] text-white" : "border border-[#ded8ce] bg-white text-[#66706b] hover:border-[#a9b7ad]"}`}>Verified only</button>
            </div>
          )}
          {listingsLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-[310px] animate-pulse rounded-2xl bg-[#e9e6df]" />)}</div>
          ) : visibleFeatured.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleFeatured.map((listing) => (
                <Link key={listing.id} href={`/listing/${listing.id}`} className="group overflow-hidden rounded-2xl border border-[#e7e3dc] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#edb0a4] hover:shadow-[0_22px_55px_-35px_rgba(24,30,34,.35)]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#e9e6df]">
                    {listing.image ? <img src={listing.image} alt={listing.title} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-sm text-[#858b87]">Image coming soon</div>}
                    {listing.verified && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold text-[#294a39] shadow">✓ Verified listing</span>}
                    <span className="absolute bottom-3 left-3 rounded-full bg-[#101820]/80 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">GoDeels listing</span>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-base font-bold text-[#202a30]">{listing.title}</h3><p className="mt-1 truncate text-xs text-[#858b87]">{listing.neighborhood}, {listing.city}</p></div><span className="shrink-0 text-base font-bold text-[#ed634b]">{formatPrice(listing.price)}</span></div>
                    <div className="mt-3 flex gap-3 border-t border-[#efede8] pt-3 text-xs text-[#68716e]"><span>{listing.bedrooms} BHK</span><span>·</span><span>{listing.bathrooms} bath</span><span>·</span><span>{listing.sqft.toLocaleString("en-IN")} sq.ft.</span></div>
                    <div className="mt-3 flex items-center justify-between text-xs font-bold"><span className="text-[#7d8581]">See property details</span><span className="text-[#ed634b] transition group-hover:translate-x-1"><Arrow /></span></div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-dashed border-[#d8d3ca] bg-[#f8f6f1] px-6 py-8 text-center sm:flex-row sm:text-left">
              <div><p className="text-lg font-bold text-[#202a30]">Your next find starts here.</p><p className="mt-1 max-w-xl text-sm leading-6 text-[#7b827f]">There are no published properties to feature yet. Explore the marketplace or add the first listing.</p></div>
              <div className="flex shrink-0 flex-wrap justify-center gap-2"><Link href="/search" className="rounded-xl bg-[#ed634b] px-5 py-3 text-sm font-bold text-white">Explore properties</Link><Link href="/post-listing" className="rounded-xl border border-[#ded9d0] bg-white px-5 py-3 text-sm font-bold text-[#29343a]">List a property</Link></div>
            </div>
          )}
        </div>
      </motion.section>

      <motion.section className="border-y border-[#e8e3da] bg-[#f0eee8] py-11 lg:py-13" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-10">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[.2em] text-[#ed634b]">Plan the numbers first</p>
            <h2 className="text-2xl font-semibold leading-tight tracking-[-.05em] text-[#202a30] sm:text-3xl">Know what the home may cost each month.</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#737b79]">Adjust the price, down payment and loan terms to get a quick EMI estimate before shortlisting properties.</p>
            <p className="mt-4 text-xs text-[#858b87]">A planning estimate, not a loan offer or eligibility check.</p>
          </div>
          <div className="rounded-2xl border border-[#e1dcd2] bg-[#fffefa] p-4 shadow-[0_16px_45px_-36px_rgba(24,30,34,.3)] sm:p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-2 flex justify-between text-xs font-semibold text-[#59635e]"><span>Property price</span><strong>₹{(homePrice/100000).toFixed(0)} lakh</strong></span><input type="range" min="1500000" max="15000000" step="100000" value={homePrice} onChange={(event) => setHomePrice(Number(event.target.value))} className="w-full accent-[#ed634b]"/></label>
              <label className="block"><span className="mb-2 flex justify-between text-xs font-semibold text-[#59635e]"><span>Down payment</span><strong>{downPayment}%</strong></span><input type="range" min="10" max="50" step="5" value={downPayment} onChange={(event) => setDownPayment(Number(event.target.value))} className="w-full accent-[#ed634b]"/></label>
              <label className="block"><span className="mb-2 flex justify-between text-xs font-semibold text-[#59635e]"><span>Interest rate</span><strong>{interestRate.toFixed(1)}%</strong></span><input type="range" min="6" max="14" step=".1" value={interestRate} onChange={(event) => setInterestRate(Number(event.target.value))} className="w-full accent-[#ed634b]"/></label>
              <label className="block"><span className="mb-2 flex justify-between text-xs font-semibold text-[#59635e]"><span>Loan tenure</span><strong>{loanYears} years</strong></span><input type="range" min="5" max="30" step="1" value={loanYears} onChange={(event) => setLoanYears(Number(event.target.value))} className="w-full accent-[#ed634b]"/></label>
            </div>
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl bg-[#1d382d] px-4 py-4 text-white sm:flex-row sm:items-center">
              <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-white/65">Estimated monthly EMI</p><p className="mt-1 text-2xl font-bold tracking-tight">₹{Math.round(estimatedEmi).toLocaleString("en-IN")}</p></div>
              <div className="text-xs text-white/70 sm:text-right"><p>Loan amount</p><p className="font-semibold text-white">₹{Math.round(loanPrincipal).toLocaleString("en-IN")}</p><p className="mt-1">Down payment ₹{Math.round(homePrice-loanPrincipal).toLocaleString("en-IN")}</p></div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Your property toolkit</p><h2 className="text-3xl font-semibold tracking-[-.055em] sm:text-4xl">Make the next decision with clarity.</h2></div><Link href="/search" className="text-sm font-bold text-[#ed634b] hover:underline">Explore the marketplace ↗</Link></div>
        <div className="grid gap-3 lg:grid-cols-3">
          {tools.map((tool, index) => <Link key={tool.title} href={tool.href} className="group flex gap-4 rounded-2xl border border-[#e9e5de] bg-[#fffefa] p-5 transition hover:-translate-y-1 hover:border-[#edb0a4] hover:shadow-lg"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f9e8e3] text-2xl text-[#dc5c45]">{tool.icon}</span><span className="min-w-0"><span className="block text-base font-bold">{tool.title}</span><span className="mt-1 block text-xs leading-5 text-[#737b79]">{tool.description}</span><span className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#dc5c45]">{tool.link} <Arrow /></span></span><span className="ml-auto text-[10px] font-bold text-[#b5b5af]">0{index + 1}</span></Link>)}
        </div>
      </motion.section>

      <motion.section className="border-y border-[#e8e3da] bg-[#ebe8e1] py-14 lg:py-16" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-10">
          <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">For owners, agents & developers</p><h2 className="max-w-xl text-3xl font-semibold leading-[1.04] tracking-[-.055em] sm:text-4xl">Put your property in the picture.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-[#737b79]">Create a listing, add property photos and keep incoming enquiries organised from your GoDeels account.</p><div className="mt-5 flex flex-wrap gap-2"><Link href="/post-listing" className="rounded-xl bg-[#ed634b] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d94f39]">Post a property <Arrow /></Link><Link href="/my-listings" className="rounded-xl border border-[#d9d4cb] bg-white px-5 py-3 text-sm font-bold text-[#263138] transition hover:border-[#edb0a4]">Manage listings <Arrow /></Link></div></div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[["01","Create","Add details, location and photos."],["02","Connect","Receive enquiries from interested people."],["03","Manage","Keep listings and conversations together."]].map(([n,title,detail]) => <div key={n} className="rounded-xl border border-[#ddd7cc] bg-[#f8f6f1] p-4"><span className="text-xs font-bold text-[#ed634b]">{n}</span><h3 className="mt-4 text-sm font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-[#7b827f]">{detail}</p></div>)}
          </div>
        </div>
      </motion.section>

      <motion.section className="border-t border-[#e7e3dc] bg-[#fffefa]" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, ease: "easeOut" }}>
        <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-12">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div><p className="mb-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#ed634b]">Explore by location</p><h2 className="text-2xl font-semibold tracking-[-.05em] text-[#172027] sm:text-3xl">Find a home along the Western Line.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#737b79]">Browse property around the railway stations and neighbourhoods across the Vasai–Virar and Mumbai suburban belt.</p></div>
            <Link href="/search" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#dc5c45] hover:gap-3">All locations <Arrow /></Link>
          </div>
          <div className="grid gap-6 border-y border-[#e9e5de] py-6 sm:grid-cols-2 lg:grid-cols-4">
            <div><h3 className="text-xs font-bold uppercase tracking-[.14em] text-[#263138]">Station-wise search</h3><div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 text-sm text-[#737b79]">{["Bhayandar","Mira Road","Dahisar","Borivali","Vasai Road","Naigaon","Nalasopara","Virar"].map((place) => <Link key={place} href={"/search?location=" + encodeURIComponent(place)} className="transition hover:text-[#dc5c45]">{place} <span className="text-[#ed634b]">↗</span></Link>)}</div></div>
            <div><h3 className="text-xs font-bold uppercase tracking-[.14em] text-[#263138]">Vasai–Virar neighbourhoods</h3><div className="mt-4 flex flex-col gap-3 text-sm text-[#737b79]">{["Vasai East","Vasai West","Nalasopara East","Nalasopara West","Virar East","Virar West"].map((place) => <Link key={place} href={"/search?location=" + encodeURIComponent(place)} className="transition hover:text-[#dc5c45]">{place} <span className="text-[#ed634b]">↗</span></Link>)}</div></div>
            <div><h3 className="text-xs font-bold uppercase tracking-[.14em] text-[#263138]">Popular property searches</h3><div className="mt-4 flex flex-col gap-3 text-sm text-[#737b79]"><Link href="/search?type=apartment" className="transition hover:text-[#dc5c45]">Flats & apartments</Link><Link href="/search?type=house" className="transition hover:text-[#dc5c45]">Independent homes</Link><Link href="/search?type=plot" className="transition hover:text-[#dc5c45]">Plots & land</Link><Link href="/search?type=commercial" className="transition hover:text-[#dc5c45]">Shops & commercial spaces</Link><Link href="/search?intent=rent" className="transition hover:text-[#dc5c45]">Rental homes</Link></div></div>
            <div><h3 className="text-xs font-bold uppercase tracking-[.14em] text-[#263138]">Nearby city markets</h3><div className="mt-4 flex flex-col gap-3 text-sm text-[#737b79]">{["Thane","Navi Mumbai","Andheri","Borivali","South Mumbai"].map((place) => <Link key={place} href={"/search?location=" + encodeURIComponent(place)} className="transition hover:text-[#dc5c45]">{place}</Link>)}</div></div>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-[#858b87]"><span className="mr-1 font-bold uppercase tracking-[.12em] text-[#5e6865]">Quick routes</span>{["Vasai Road to Virar","Naigaon to Nalasopara","Mira Road to Vasai"].map((route) => <span key={route} className="rounded-full border border-[#e5e0d7] px-3 py-1.5">{route}</span>)}</div>
        </div>
      </motion.section>
      <footer className="bg-[#101820] text-white">
        <div className="mx-auto grid max-w-7xl gap-9 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr] lg:px-10 lg:py-14">
          <div><Link href="/" className="text-2xl font-black tracking-[-.06em]">GoDeels<span className="text-[#ed634b]">.</span></Link><p className="mt-3 max-w-xs text-sm leading-6 text-white/55">Discover homes, compare neighbourhoods and connect with property owners across the Mumbai Metropolitan Region.</p><p className="mt-4 text-[10px] font-bold uppercase tracking-[.18em] text-[#ff765d]">Local insight. Better moves.</p><Link href="/post-listing" className="mt-5 inline-flex rounded-lg bg-[#ed634b] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#d94f39]">List your property <Arrow /></Link></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-white">Discover</p><div className="mt-4 flex flex-col gap-3 text-sm text-white/60"><Link href="/search?intent=buy" className="hover:text-white">Buy property</Link><Link href="/search?intent=rent" className="hover:text-white">Rent a home</Link><Link href="/search?intent=new-projects" className="hover:text-white">New projects</Link><Link href="/search?intent=commercial" className="hover:text-white">Commercial spaces</Link><Link href="/search" className="hover:text-white">All properties</Link></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-white">Tools & account</p><div className="mt-4 flex flex-col gap-3 text-sm text-white/60"><Link href="/saved" className="hover:text-white">Saved properties</Link><Link href="/compare" className="hover:text-white">Compare homes</Link><Link href="/inquiries" className="hover:text-white">Your enquiries</Link><Link href="/my-listings" className="hover:text-white">Manage listings</Link><Link href="/signin" className="hover:text-white">Sign in</Link><Link href="/signup" className="hover:text-white">Create account</Link></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-white">For property owners</p><div className="mt-4 flex flex-col gap-3 text-sm text-white/60"><Link href="/post-listing" className="hover:text-white">Post a property</Link><Link href="/my-listings" className="hover:text-white">Your listings</Link><Link href="/inquiries" className="hover:text-white">Manage enquiries</Link><Link href="/signup" className="hover:text-white">Join GoDeels</Link></div></div>
          <div><p className="text-xs font-bold uppercase tracking-[.16em] text-white">Explore the region</p><div className="mt-4 flex flex-col gap-3 text-sm text-white/60">{["Vasai–Virar","Nalasopara","Naigaon","Mira Road","Bhayandar","Borivali"].map((place) => <Link key={place} href={"/search?location=" + encodeURIComponent(place)} className="hover:text-white">{place}</Link>)}</div></div>
        </div>
        <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10"><span>© {new Date().getFullYear()} GoDeels. Property discovery, rethought.</span><div className="flex flex-wrap gap-x-5 gap-y-2"><Link href="/search" className="hover:text-white/80">Explore</Link><Link href="/post-listing" className="hover:text-white/80">List property</Link><Link href="/signin" className="hover:text-white/80">Account</Link><span>Made for the Mumbai region</span></div></div></div>
      </footer>
    </main>
  );
}
