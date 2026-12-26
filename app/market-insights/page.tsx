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
    <main className="intelligence-shell">
      <div className="intelligence-container">
        <Link href="/" className="intelligence-back">← GoDeels home</Link>
        <p className="intelligence-eyebrow">GoDeels · Locality intelligence</p>
        <h1 className="intelligence-title">Put a property price in context.</h1>
        <p className="intelligence-intro">Compare an asking rate with a locality benchmark you trust. This page does not fetch or claim verified transaction data.</p>
        <div className="intelligence-grid">
          <section className="intelligence-panel">
            <h2 className="intelligence-panel-title">Comparison inputs</h2>
            <div className="intelligence-fields">
              <label className="intelligence-field">Locality<input value={locality} onChange={e=>setLocality(e.target.value)}/></label>
              <label className="intelligence-field">Benchmark rate (₹ / sq.ft.)<input type="number" min="0" value={benchmark} onChange={e=>setBenchmark(e.target.value)}/></label>
              <label className="intelligence-field">Property asking price (₹)<input type="number" min="0" value={propertyPrice} onChange={e=>setPropertyPrice(e.target.value)}/></label>
              <label className="intelligence-field">Carpet area (sq.ft.)<input type="number" min="1" value={carpetArea} onChange={e=>setCarpetArea(e.target.value)}/></label>
            </div>
          </section>
          <section className="intelligence-panel warm">
            <p className="intelligence-kicker">Your comparison · {locality || "Locality not specified"}</p>
            <p className="intelligence-primary-label">Calculated asking rate</p>
            <strong className="intelligence-primary-value">{money(result.rate)} <span style={{fontSize:14,fontWeight:400}}>/ sq.ft.</span></strong>
            <div className="intelligence-result-list">
              <div className="intelligence-result-row"><span>Entered benchmark</span><b>{money(result.reference)} / sq.ft.</b></div>
              <div className="intelligence-result-row"><span>Difference</span><b>{result.difference === null ? "Add benchmark" : `${result.difference > 0 ? "+" : ""}${result.difference.toFixed(1)}%`}</b></div>
            </div>
            <p className="intelligence-disclaimer">Benchmark entered by you. Not GoDeels market data, a valuation, or a recommendation. Asking rates may differ from registered transaction prices and achieved prices.</p>
            <Link href="/search" className="intelligence-cta">Search properties →</Link>
          </section>
        </div>
      </div>
    </main>
  );
}
