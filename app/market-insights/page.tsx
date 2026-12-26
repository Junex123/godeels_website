"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

function money(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export default function MarketInsightsPage() {
  const [locality, setLocality] = useState("Virar West");
  const [benchmark, setBenchmark] = useState("9500");
  const [propertyPrice, setPropertyPrice] = useState("7500000");
  const [carpetArea, setCarpetArea] = useState("780");

  const result = useMemo(() => {
    const price = Math.max(0, Number(propertyPrice) || 0);
    const area = Math.max(0, Number(carpetArea) || 0);
    const reference = Math.max(0, Number(benchmark) || 0);
    const rate = area > 0 ? price / area : 0;
    return { rate, reference, difference: reference > 0 ? ((rate / reference) - 1) * 100 : null };
  }, [propertyPrice, carpetArea, benchmark]);

  return (
    <main className="min-h-screen bg-[#f6f4ee] px-4 py-10 text-[#26342b] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-xs font-semibold text-[#826a43] hover:underline">← GoDeels home</Link>
        <div className="mt-5 max-w-3xl">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b7047]">GoDeels · Locality intelligence</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#26382d] sm:text-5xl">Put a property price in context.</h1>
          <p className="mt-3 text-sm leading-6 text-[#73796f]">Compare an asking rate with a locality benchmark you trust. This page does not fetch or claim verified transaction data.</p>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_.9fr]">
          <section className="border border-[#e5dfd2] bg-white p-6">
            <h2 className="font-serif text-xl font-semibold">Comparison inputs</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#687267]">Locality<input value={locality} onChange={e=>setLocality(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm font-normal text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Benchmark rate (₹ / sq.ft.)<input type="number" min="0" value={benchmark} onChange={e=>setBenchmark(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm font-normal text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Property asking price (₹)<input type="number" min="0" value={propertyPrice} onChange={e=>setPropertyPrice(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm font-normal text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Carpet area (sq.ft.)<input type="number" min="1" value={carpetArea} onChange={e=>setCarpetArea(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm font-normal text-[#26342b] outline-none focus:border-[#a99570]"/></label>
            </div>
          </section>
          <section className="border border-[#e5dfd2] bg-[#fffdf8] p-6">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#8b7047]">Your comparison · {locality || "Locality not specified"}</p>
            <p className="mt-4 text-xs text-[#858a80]">Calculated asking rate</p>
            <strong className="mt-1 block font-serif text-4xl text-[#254633]">{money(result.rate)} <span className="text-base font-normal">/ sq.ft.</span></strong>
            <div className="mt-6 space-y-4 border-t border-[#e8e3d8] pt-5 text-sm">
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Entered benchmark</span><b>{money(result.reference)} / sq.ft.</b></div>
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Difference</span><b>{result.difference === null ? "Add benchmark" : `${result.difference > 0 ? "+" : ""}${result.difference.toFixed(1)}%`}</b></div>
            </div>
            <p className="mt-6 border-l-2 border-[#b9a987] pl-3 text-[10px] leading-5 text-[#92958b]">Benchmark entered by you. Not GoDeels market data, a valuation, or a recommendation. Asking rates may differ from registered transaction prices and achieved prices.</p>
            <Link href="/search" className="mt-6 inline-flex border border-[#304b37] bg-[#304b37] px-4 py-3 text-xs font-semibold text-white hover:bg-[#3e6047]">Search properties →</Link>
          </section>
        </div>
      </div>
    </main>
  );
}
