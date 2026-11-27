"use client";

import { useActionState, useState } from "react";
import { saveTicketPrices, type PriceState } from "@/app/(staff)/admin/ticketing/actions";

type Cat = { name: string; note: string };
type Price = { name: string; price: number; capacity: number; left: number };
export type PriceMatch = { id: string; label: string; prices: Price[] };

/** Admin editor: pick a match, set each category's price (L$) and seats, save to the database. */
export function TicketPrices({ matches, categories }: { matches: PriceMatch[]; categories: readonly Cat[] }) {
  const [fixtureId, setFixtureId] = useState(matches[0]?.id ?? "");
  const [state, action, pending] = useActionState<PriceState, FormData>(saveTicketPrices, undefined);
  const match = matches.find((m) => m.id === fixtureId);
  const current = (name: string) => match?.prices.find((p) => p.name === name);
  if (!matches.length) return <div className="admin-panel"><div className="empty-state">No matches yet. Add fixtures first.</div></div>;
  return <form action={action} className="admin-panel" key={fixtureId}>
    <h2>Ticket prices</h2>
    <div className="admin-form-grid">
      <label>Match<select name="fixtureId" value={fixtureId} onChange={(e) => setFixtureId(e.target.value)}>
        {matches.map((m) => <option key={m.id} value={m.id}>{m.label}{m.prices.length ? "" : " (no prices yet)"}</option>)}
      </select></label>
    </div>
    <h3>Categories</h3>
    <div className="ticket-category-head"><span>Category</span><span>Price (L$)</span><span>Seats</span></div>
    {categories.map((c, i) => {
      const p = current(c.name);
      return <div className="ticket-category-row ticket-price-row" key={c.name}>
        <span><b>{c.name}</b><small>{c.note}{p && p.capacity > p.left ? `. ${p.capacity - p.left} sold` : ""}</small></span>
        <input name={`price${i}`} type="number" min="0" step="1" inputMode="numeric" required defaultValue={p?.price ?? ""} aria-label={`${c.name} price in Liberian dollars`} />
        <input name={`seats${i}`} type="number" min="0" step="1" inputMode="numeric" required defaultValue={p?.capacity ?? ""} aria-label={`${c.name} seats`} />
      </div>;
    })}
    <div className="ticket-config-actions">
      <button className="action-button primary" disabled={pending}>{pending ? "Saving…" : "Save prices"}</button>
      <span>Changes show on the public Tickets page straight away and are recorded in the audit log.</span>
    </div>
    {state?.error && <p className="form-message" role="alert">{state.error}</p>}
    {state?.ok && <p className="form-message" role="status">{state.ok}</p>}
  </form>;
}
