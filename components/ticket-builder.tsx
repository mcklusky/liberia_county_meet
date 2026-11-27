"use client";

import { useMemo, useState } from "react";
import { fixtures } from "@/lib/site-data";
import { Kit } from "@/components/site/kit";
import { fmtDay } from "@/components/site/ui";

const types = [
  { id: "grandstand", name: "Grandstand", note: "Covered seating", price: 1500 },
  { id: "county", name: "County stand", note: "With the travelling supporters", price: 800 },
  { id: "youth", name: "Youth", note: "Under 18", price: 350 },
];
const fmt = (n: number) => `L$${n.toLocaleString("en-US")}`;

export function TicketBuilder() {
  const [eventId, setEventId] = useState(fixtures.find((f) => f.sport === "Football")?.id ?? fixtures[0].id);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const total = useMemo(() => types.reduce((sum, t) => sum + (qty[t.id] || 0) * t.price, 0), [qty]);
  const count = Object.values(qty).reduce((a, b) => a + b, 0);
  const ev = fixtures.find((f) => f.id === eventId)!;
  const step = (id: string, d: number) => { setMessage(""); setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(10, (q[id] || 0) + d)) })); };
  return <div className="tk">
    <div className="tk-main">
      <label className="field"><span>Match</span>
        <select value={eventId} onChange={(e) => { setEventId(e.target.value); setMessage(""); }}>{fixtures.map((f) => <option key={f.id} value={f.id}>{f.home} v {f.away}, {f.sport}, {fmtDay(f.date)}</option>)}</select>
      </label>
      <h2>Seats</h2>
      <ul className="tk-types">{types.map((t) => <li key={t.id}>
        <span><b>{t.name}</b><small>{t.note}</small></span>
        <strong>{fmt(t.price)}</strong>
        <span className="qty">
          <button type="button" aria-label={`One fewer ${t.name}`} onClick={() => step(t.id, -1)} disabled={!qty[t.id]}>−</button>
          <output aria-live="polite" aria-label={`${t.name} tickets`}>{qty[t.id] || 0}</output>
          <button type="button" aria-label={`One more ${t.name}`} onClick={() => step(t.id, 1)}>+</button>
        </span>
      </li>)}</ul>
    </div>
    <aside className="stub">
      <div className="stub-teams"><Kit county={ev.home} size={52} /><span>v</span><Kit county={ev.away} size={52} /></div>
      <h2>{ev.home} v {ev.away}</h2>
      <p>{ev.sport}, {fmtDay(ev.date, "long")}, {ev.time}<br />{ev.venue}, {ev.city}</p>
      <div className="stub-total"><span>{count} {count === 1 ? "ticket" : "tickets"}</span><b>{fmt(total)}</b></div>
      <button type="button" className="btn btn-red btn-full" disabled={!total} onClick={() => setMessage("Ticket sales are not open yet. Nothing has been charged.")}>Continue to payment</button>
      <p className="stub-msg" role="status">{message}</p>
    </aside>
  </div>;
}
