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
    <main className="intelligence-shell">
      <div className="intelligence-container">
        <Link href="/" className="intelligence-back">← GoDeels home</Link>
        <p className="intelligence-eyebrow">GoDeels · Buyer intelligence</p>
        <h1 className="intelligence-title">Know what feels affordable.</h1>
        <p className="intelligence-intro">Estimate monthly EMI, loan amount, upfront cash and illustrative gross rental yield using your assumptions.</p>
        <div className="intelligence-grid">
          <section className="intelligence-panel">
            <h2 className="intelligence-panel-title">Your assumptions</h2>
            <div className="intelligence-fields">
              <label className="intelligence-field">Property price (₹)<input type="number" min="0" step="50000" value={price} onChange={e=>setPrice(e.target.value)}/></label>
              <label className="intelligence-field">Down payment (₹)<input type="number" min="0" step="50000" value={downPayment} onChange={e=>setDownPayment(e.target.value)}/></label>
              <label className="intelligence-field">Annual interest rate (%)<input type="number" min="0" max="30" step="0.1" value={rate} onChange={e=>setRate(e.target.value)}/></label>
              <label className="intelligence-field">Loan tenure (years)<input type="number" min="1" max="40" value={years} onChange={e=>setYears(e.target.value)}/></label>
              <label className="intelligence-field">Other purchase costs (%)<input type="number" min="0" max="30" step="0.5" value={purchaseCosts} onChange={e=>setPurchaseCosts(e.target.value)}/><small className="intelligence-helper">Your estimate for stamp duty, registration and other charges.</small></label>
              <label className="intelligence-field">Expected monthly rent (₹)<input type="number" min="0" value={monthlyRent} onChange={e=>setMonthlyRent(e.target.value)}/></label>
            </div>
          </section>
          <section className="intelligence-panel warm">
            <p className="intelligence-kicker">Illustrative estimate</p>
            <p className="intelligence-primary-label">Estimated monthly EMI</p>
            <strong className="intelligence-primary-value">{money(result.emi)}</strong>
            <div className="intelligence-result-list">
              <div className="intelligence-result-row"><span>Loan amount</span><b>{money(result.principal)}</b></div>
              <div className="intelligence-result-row"><span>Estimated extra costs</span><b>{money(result.extras)}</b></div>
              <div className="intelligence-result-row"><span>Cash needed upfront</span><b>{money(result.upfront)}</b></div>
              <div className="intelligence-result-row"><span>Gross rental yield</span><b>{result.rentYield.toFixed(2)}%</b></div>
              <div className="intelligence-result-row"><span>Total EMI payments</span><b>{money(result.emi * result.months)}</b></div>
            </div>
            <p className="intelligence-note">Planning estimate only, not a lender quote. Excludes taxes, insurance, lender fees and rate changes. Confirm local purchase costs independently.</p>
            <Link href="/search" className="intelligence-cta">Explore properties →</Link>
          </section>
        </div>
      </div>
    </main>
  );
}
