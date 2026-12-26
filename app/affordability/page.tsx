"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

function money(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export default function AffordabilityPage() {
  const [price, setPrice] = useState("7500000");
  const [downPayment, setDownPayment] = useState("1500000");
  const [rate, setRate] = useState("8.5");
  const [years, setYears] = useState("20");
  const [purchaseCosts, setPurchaseCosts] = useState("8");
  const [monthlyRent, setMonthlyRent] = useState("18000");

  const result = useMemo(() => {
    const amount = Math.max(0, Number(price) || 0);
    const down = Math.min(amount, Math.max(0, Number(downPayment) || 0));
    const principal = amount - down;
    const monthlyRate = Math.max(0, Number(rate) || 0) / 1200;
    const months = Math.max(1, (Number(years) || 1) * 12);
    const emi = monthlyRate === 0 ? principal / months : principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    const extras = amount * Math.max(0, Number(purchaseCosts) || 0) / 100;
    const rentYield = amount > 0 ? (Math.max(0, Number(monthlyRent) || 0) * 12 / amount) * 100 : 0;
    return { principal, months, emi, extras, upfront: down + extras, rentYield };
  }, [price, downPayment, rate, years, purchaseCosts, monthlyRent]);

  return (
    <main className="min-h-screen bg-[#f6f4ee] px-4 py-10 text-[#26342b] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-xs font-semibold text-[#826a43] hover:underline">← GoDeels home</Link>
        <div className="mt-5 max-w-3xl">
          <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8b7047]">GoDeels · Buyer intelligence</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-[#26382d] sm:text-5xl">Know what feels affordable.</h1>
          <p className="mt-3 text-sm leading-6 text-[#73796f]">Estimate monthly EMI, loan amount, upfront cash and illustrative gross rental yield using your assumptions.</p>
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <section className="border border-[#e5dfd2] bg-white p-6">
            <h2 className="font-serif text-xl font-semibold">Your assumptions</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#687267]">Property price (₹)<input type="number" min="0" step="50000" value={price} onChange={e=>setPrice(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Down payment (₹)<input type="number" min="0" step="50000" value={downPayment} onChange={e=>setDownPayment(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Annual interest rate (%)<input type="number" min="0" max="30" step="0.1" value={rate} onChange={e=>setRate(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Loan tenure (years)<input type="number" min="1" max="40" value={years} onChange={e=>setYears(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/></label>
              <label className="text-xs font-semibold text-[#687267]">Other purchase costs (%)<input type="number" min="0" max="30" step="0.5" value={purchaseCosts} onChange={e=>setPurchaseCosts(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/><small className="mt-1 block font-normal text-[#999c92]">Your estimate for stamp duty, registration and other charges.</small></label>
              <label className="text-xs font-semibold text-[#687267]">Expected monthly rent (₹)<input type="number" min="0" value={monthlyRent} onChange={e=>setMonthlyRent(e.target.value)} className="mt-2 w-full border border-[#e4dfd4] bg-[#fffefa] px-3 py-3 text-sm text-[#26342b] outline-none focus:border-[#a99570]"/></label>
            </div>
          </section>
          <section className="border border-[#e5dfd2] bg-[#fffdf8] p-6">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#8b7047]">Illustrative estimate</p>
            <p className="mt-4 text-xs text-[#858a80]">Estimated monthly EMI</p>
            <strong className="mt-1 block font-serif text-4xl text-[#254633]">{money(result.emi)}</strong>
            <div className="mt-6 space-y-4 border-t border-[#e8e3d8] pt-5 text-sm">
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Loan amount</span><b>{money(result.principal)}</b></div>
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Estimated extra costs</span><b>{money(result.extras)}</b></div>
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Cash needed upfront</span><b>{money(result.upfront)}</b></div>
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Gross rental yield</span><b>{result.rentYield.toFixed(2)}%</b></div>
              <div className="flex justify-between gap-3"><span className="text-[#858a80]">Total EMI payments</span><b>{money(result.emi * result.months)}</b></div>
            </div>
            <p className="mt-6 text-[10px] leading-5 text-[#92958b]">Planning estimate only, not a lender quote. Excludes taxes, insurance, lender fees and rate changes. Confirm local purchase costs independently.</p>
            <Link href="/search" className="mt-6 inline-flex border border-[#304b37] bg-[#304b37] px-4 py-3 text-xs font-semibold text-white hover:bg-[#3e6047]">Explore properties →</Link>
          </section>
        </div>
      </div>
    </main>
  );
}
