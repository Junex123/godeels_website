"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";

type SearchMode = "Buy" | "Rent" | "New projects" | "Commercial";

const modes: SearchMode[] = ["Buy", "Rent", "New projects", "Commercial"];

const locations = [
  { name: "Vasai", detail: "A growing residential hub", image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85" },
  { name: "Virar", detail: "More room to make your own", image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85" },
  { name: "Nalasopara", detail: "Connected everyday living", image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85" },
  { name: "Naigaon", detail: "A neighbourhood on the rise", image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85" },
];

const categories = [
  { title: "Apartments & flats", detail: "Find a place that feels like yours", icon: "⌂", href: "/search?type=apartment" },
  { title: "Independent homes", detail: "Space, privacy and your own pace", icon: "⌂", href: "/search?type=house" },
  { title: "Plots & land", detail: "Find the right ground to build on", icon: "▧", href: "/search?type=plot" },
  { title: "Commercial spaces", detail: "Room for your next big move", icon: "▥", href: "/search?type=commercial" },
];

const benefits = [
  { number: "01", title: "Search that starts with you", text: "Browse by budget, location and the details that matter. Spend less time sorting and more time finding." },
  { number: "02", title: "More clarity at every step", text: "See property details, compare your shortlist and keep important information together." },
  { number: "03", title: "A smoother way to connect", text: "Reach out about a property and keep your conversations and enquiries organised." },
];

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true" className="inline-block text-lg leading-none">{diagonal ? "↗" : "→"}</span>;
}

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<SearchMode>("Buy");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("Any budget");
  const [propertyType, setPropertyType] = useState("Any property type");

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    params.set("intent", mode.toLowerCase().replace(" ", "-"));
    if (location.trim()) params.set("location", location.trim());
    if (budget !== "Any budget") params.set("budget", budget);
    if (propertyType !== "Any property type") params.set("type", propertyType);
    router.push(`/search?${params.toString()}`);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f7f4] text-[#18231f]">
      <section className="relative isolate min-h-[690px] overflow-hidden bg-[#10251f] text-white sm:min-h-[730px]">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=90')" }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0d211b]/95 via-[#10251f]/75 to-[#10251f]/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10251f]/80 via-transparent to-black/15" />

        <div className="mx-auto flex max-w-7xl flex-col px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:px-10 lg:pt-28">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65 }}>
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#c9e7a4]" />
              Your next chapter starts here
            </p>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
              Find a place
              <br />
              <span className="font-normal italic text-[#d2e6b7]">to call your own.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
              Thoughtful property discovery for buying, renting and investing across Vasai, Virar and the neighbourhoods around them.
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.12 }} className="mt-12 w-full max-w-4xl">
            <div className="mb-0 flex flex-wrap gap-1">
              {modes.map((item) => (
                <button key={item} type="button" onClick={() => setMode(item)} className={`rounded-t-xl px-5 py-3 text-sm font-semibold transition sm:px-6 ${mode === item ? "bg-white text-[#18231f]" : "bg-white/15 text-white hover:bg-white/25"}`}>
                  {item}
                </button>
              ))}
            </div>
            <form onSubmit={handleSearch} className="grid gap-2 rounded-b-2xl rounded-tr-2xl bg-white p-3 text-[#18231f] shadow-[0_24px_80px_-24px_rgba(0,0,0,.5)] sm:grid-cols-[1.5fr_1fr_1fr_auto] sm:items-center sm:gap-0 sm:p-2">
              <label className="flex min-w-0 flex-col px-3 py-2 sm:border-r sm:border-[#e7e9e4]">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a837d]">Location</span>
                <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Area, landmark or project" className="w-full border-0 bg-transparent p-0 text-sm font-medium text-[#18231f] outline-none placeholder:font-normal placeholder:text-[#9aa19c] focus:ring-0" />
              </label>
              <label className="flex flex-col px-3 py-2 sm:border-r sm:border-[#e7e9e4]">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a837d]">Budget</span>
                <select value={budget} onChange={(event) => setBudget(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-medium text-[#18231f] outline-none focus:ring-0">
                  <option>Any budget</option><option>Under ₹25 lakh</option><option>₹25–50 lakh</option><option>₹50–75 lakh</option><option>₹75 lakh–1 crore</option><option>Above ₹1 crore</option>
                </select>
              </label>
              <label className="flex flex-col px-3 py-2">
                <span className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a837d]">Property type</span>
                <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)} className="w-full border-0 bg-transparent p-0 text-sm font-medium text-[#18231f] outline-none focus:ring-0">
                  <option>Any property type</option><option>Apartment</option><option>Independent house</option><option>Plot</option><option>Commercial</option>
                </select>
              </label>
              <button type="submit" className="flex items-center justify-center gap-3 rounded-xl bg-[#b8d69a] px-7 py-4 text-sm font-bold text-[#17251d] transition hover:bg-[#c8e3ad] sm:py-5">
                Search homes <ArrowIcon />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/70">
              <span className="font-semibold text-white/90">Popular searches</span>
              {["2 BHK in Vasai", "Flats in Virar", "Rent in Naigaon"].map((query) => <button key={query} type="button" onClick={() => { setLocation(query); }} className="border-b border-white/30 pb-0.5 transition hover:border-white hover:text-white">{query}</button>)}
            </div>
          </motion.div>
          <div className="mt-16 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-white/20 pt-6 text-xs text-white/70">
            <span><strong className="mr-2 text-white">Buy</strong> Find your place</span>
            <span><strong className="mr-2 text-white">Rent</strong> Make a move</span>
            <span><strong className="mr-2 text-white">Sell</strong> Reach the right people</span>
            <span><strong className="mr-2 text-white">Invest</strong> Explore opportunities</span>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-12 right-10 hidden max-w-[190px] rotate-[-5deg] rounded-2xl border border-white/25 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-xl xl:block">
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/65">A better move</p>
          <p className="mt-2 text-lg font-medium leading-tight">Begins with the right address.</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#78866f]">Explore your options</p>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">The right kind of space<br className="hidden sm:block" /> for every next step.</h2>
          </div>
          <Link href="/search" className="inline-flex items-center gap-2 self-start text-sm font-bold text-[#38543f] transition hover:gap-3 sm:self-auto">Explore all properties <ArrowIcon /></Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((item, index) => (
            <Link href={item.href} key={item.title} className="group rounded-2xl border border-[#e6e8e1] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#c8d5bd] hover:shadow-[0_18px_45px_-28px_rgba(29,54,37,.35)]">
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff3e9] text-2xl text-[#4c674b]">{item.icon}</span>
                <span className="text-xs text-[#9aa19a]">0{index + 1}</span>
              </div>
              <h3 className="mt-9 text-lg font-semibold tracking-tight">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#7d867e]">{item.detail}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#496448] transition group-hover:gap-3">Explore <ArrowIcon /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#e9eee5] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#78866f]">Find your neighbourhood</p>
              <h2 className="text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">Closer to the life<br className="hidden sm:block" /> you want to live.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-[#68746a]">Explore the communities shaping the western suburbs, from everyday essentials to the places you’ll grow into.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {locations.map((place, index) => (
              <Link href={`/search?location=${encodeURIComponent(place.name)}`} key={place.name} className="group relative min-h-[300px] overflow-hidden rounded-2xl bg-[#25362c] sm:min-h-[360px]">
                <div className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: `url('${place.image}')` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1b14]/90 via-[#0b1b14]/15 to-transparent" />
                <div className="absolute left-5 top-5 rounded-full border border-white/30 bg-black/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">0{index + 1} / 04</div>
                <div className="absolute inset-x-5 bottom-5 text-white">
                  <h3 className="text-2xl font-semibold tracking-tight">{place.name}</h3>
                  <p className="mt-1 text-sm text-white/75">{place.detail}</p>
                  <span className="mt-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/50 transition group-hover:bg-white group-hover:text-[#18231f]"><ArrowIcon diagonal /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="mb-10 max-w-2xl">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#78866f]">A clearer way forward</p>
          <h2 className="text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">Good decisions start with better tools.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#6e786f]">From the first search to the final shortlist, keep the important parts of your property journey in one place.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/search" className="group rounded-2xl border border-[#e6e8e1] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff3e9] text-xl text-[#496448]">⌕</span>
            <h3 className="mt-7 text-lg font-semibold">Smarter property discovery</h3>
            <p className="mt-2 text-sm leading-6 text-[#7d867e]">Narrow down options by location, budget and the details that matter to you.</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#496448]">Explore homes <ArrowIcon /></span>
          </Link>
          <Link href="/compare" className="group rounded-2xl border border-[#e6e8e1] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff3e9] text-xl text-[#496448]">⇄</span>
            <h3 className="mt-7 text-lg font-semibold">Compare your shortlist</h3>
            <p className="mt-2 text-sm leading-6 text-[#7d867e]">Put shortlisted properties side by side to weigh space, price and features.</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#496448]">Compare properties <ArrowIcon /></span>
          </Link>
          <Link href="/saved" className="group rounded-2xl border border-[#e6e8e1] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff3e9] text-xl text-[#496448]">♡</span>
            <h3 className="mt-7 text-lg font-semibold">Keep favourites close</h3>
            <p className="mt-2 text-sm leading-6 text-[#7d867e]">Save interesting homes and return to your options whenever you are ready.</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#496448]">View saved homes <ArrowIcon /></span>
          </Link>
          <Link href="/search" className="group rounded-2xl border border-[#e6e8e1] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eff3e9] text-xl text-[#496448]">⌖</span>
            <h3 className="mt-7 text-lg font-semibold">Think beyond the home</h3>
            <p className="mt-2 text-sm leading-6 text-[#7d867e]">Explore a property's surrounding area and consider the everyday commute and essentials.</p>
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#496448]">Discover locations <ArrowIcon /></span>
          </Link>
        </div>
      </section>

      <section className="bg-[#f0f1eb] py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:items-center lg:px-10">
          <div>
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#78866f]">For owners and sellers</p>
            <h2 className="max-w-xl text-3xl font-semibold leading-[1.1] tracking-[-0.05em] sm:text-5xl">Your property deserves the right attention.</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-[#6e786f]">Share your property with people looking to make their next move. Create a listing and manage your property enquiries from your GoDeels account.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/post-listing" className="inline-flex items-center gap-3 rounded-xl bg-[#183329] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#274b3b]">Post your property <ArrowIcon /></Link>
              <Link href="/my-listings" className="inline-flex items-center gap-3 rounded-xl border border-[#cfd6ca] px-6 py-4 text-sm font-semibold text-[#314b38] transition hover:bg-white">Manage listings <ArrowIcon /></Link>
            </div>
          </div>
          <div className="rounded-[26px] bg-white p-7 shadow-[0_24px_70px_-45px_rgba(24,51,41,.35)] sm:p-9">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#84917e]">A simple process</p>
            <div className="mt-6 space-y-6">
              <div className="flex gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eff3e9] text-xs font-bold text-[#496448]">01</span><div><h3 className="font-semibold">Create your listing</h3><p className="mt-1 text-sm leading-6 text-[#7d867e]">Add the property details, location and photos.</p></div></div>
              <div className="flex gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eff3e9] text-xs font-bold text-[#496448]">02</span><div><h3 className="font-semibold">Manage enquiries</h3><p className="mt-1 text-sm leading-6 text-[#7d867e]">Keep track of people interested in your property.</p></div></div>
              <div className="flex gap-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eff3e9] text-xs font-bold text-[#496448]">03</span><div><h3 className="font-semibold">Move the conversation forward</h3><p className="mt-1 text-sm leading-6 text-[#7d867e]">Follow up and organise the next steps.</p></div></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:gap-20 lg:px-10 lg:py-28">
        <div className="relative min-h-[440px] overflow-hidden rounded-[28px] bg-[#d8ded3]">
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=90')" }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14251b]/55 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 rounded-2xl border border-white/30 bg-white/90 p-5 text-[#1b2b20] shadow-xl backdrop-blur-xl sm:left-8 sm:right-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#75836e]">A more considered search</p>
            <p className="mt-2 text-xl font-semibold tracking-tight">Less scrolling. More certainty.</p>
            <p className="mt-1 text-sm text-[#788178]">Keep the details that matter in one place.</p>
          </div>
        </div>
        <div>
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#78866f]">A better way to find home</p>
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-[-0.05em] sm:text-5xl">Property search should feel simple. <span className="font-normal italic text-[#73886b]">So we made it that way.</span></h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6e786f]">A home is more than a pin on a map. GoDeels brings the search, the details and the next steps into one clear experience.</p>
          <div className="mt-9 space-y-6">
            {benefits.map((item) => (
              <div key={item.number} className="flex gap-5 border-t border-[#dfe3dc] pt-5">
                <span className="pt-1 text-xs font-bold tracking-widest text-[#8c9b82]">{item.number}</span>
                <div><h3 className="text-base font-semibold">{item.title}</h3><p className="mt-1 max-w-lg text-sm leading-6 text-[#7b857c]">{item.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-5 mb-20 overflow-hidden rounded-[28px] bg-[#183329] text-white sm:mx-8 lg:mx-auto lg:mb-28 lg:max-w-7xl">
        <div className="relative px-7 py-14 sm:px-12 sm:py-16 lg:px-20 lg:py-20">
          <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-4 -top-16 h-64 w-64 rounded-full border border-white/10" />
          <div className="relative z-10 max-w-2xl">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#c2d9aa]">Make your next move</p>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-5xl">Your next address is out there. Let’s find it.</h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/70">Start exploring homes, compare the possibilities and take the next step with GoDeels.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/search" className="inline-flex items-center gap-3 rounded-xl bg-[#c5dfa9] px-6 py-4 text-sm font-bold text-[#18291f] transition hover:bg-[#d4e9bd]">Explore properties <ArrowIcon /></Link>
              <Link href="/post-listing" className="inline-flex items-center gap-3 rounded-xl border border-white/25 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10">List your property <ArrowIcon /></Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e4e7e0] bg-[#f7f7f4] px-5 py-8 text-center text-xs text-[#8a938a]">
        GoDeels · Find a place to call your own.
      </footer>
    </main>
  );
}
