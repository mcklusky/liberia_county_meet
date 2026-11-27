"use client";

import { useState } from "react";
import type { Fixture } from "@/lib/site-data";

type Price = { name: string; note: string; price: number; left: number };

/** Public ticket picker. Prices come from the database (set by admins in /admin/ticketing). */
export function TicketBuilder({ fixtures, prices }: { fixtures: Fixture[]; prices: Record<string, Price[]> }) {
  const [eventId, setEventId] = useState(fixtures.find((f) => prices[f.dbId!])?.id ?? fixtures[0]?.id ?? "");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [message, setMessage] = useState("");
  const event = fixtures.find((item) => item.id === eventId);
  const types = event ? prices[event.dbId!] ?? [] : [];
  const total = types.reduce((sum, t) => sum + (qty[t.name] || 0) * t.price, 0);
  const fmt = (n: number) => `LRD ${n.toLocaleString("en-US")}`;
  const pick = (id: string) => { setEventId(id); setQty({}); setMessage(""); };
  if (!event) return <div className="empty-state"><b>No upcoming matches.</b></div>;
  return <div className="ticket-layout">
    <div className="panel">
      <label className="field-label">SELECT A FIXTURE<select className="filter-select ticket-event-select" value={eventId} onChange={(e) => pick(e.target.value)}>{fixtures.map((item) => <option key={item.id} value={item.id}>{item.sport} · {item.home} vs {item.away} · {item.date.slice(5).replace("-", "/")}</option>)}</select></label>
      <h2 className="section-title ticket-categories-title">Ticket categories</h2>
      {types.length ? types.map((t) => <div className="ticket-type" key={t.name}>
        <span><b>{t.name}</b><small>{t.left > 0 ? t.note : "Sold out"}</small></span>
        <strong>{fmt(t.price)}</strong>
        <div className="quantity-control">
          <button aria-label={`Remove ${t.name}`} disabled={!qty[t.name]} onClick={() => setQty({ ...qty, [t.name]: Math.max(0, (qty[t.name] || 0) - 1) })}>−</button>
          <output>{qty[t.name] || 0}</output>
          <button aria-label={`Add ${t.name}`} disabled={(qty[t.name] || 0) >= Math.min(10, t.left)} onClick={() => setQty({ ...qty, [t.name]: (qty[t.name] || 0) + 1 })}>＋</button>
        </div>
      </div>) : <div className="empty-state"><b>Prices to be announced.</b><p>The organisers haven&apos;t set ticket prices for this match yet.</p></div>}
    </div>
    <aside className="panel order-summary"><div className="eyebrow">YOUR ORDER</div><h2 className="section-title">Your matchday</h2>
      <p><b>{event.home} vs {event.away}</b><br />{event.date} · {event.time}<br />{event.venue}, {event.city}</p>
      <div className="order-total"><span>Total</span><b>{fmt(total)}</b></div>
      <button className="button-dark" onClick={() => setMessage("Online payment isn't open yet. Nothing has been charged.")} disabled={!total}>Continue to checkout ↗</button>
      {message && <p className="form-message" role="status">{message}</p>}
      <small>Online payment opens once the organisers confirm the payment provider.</small>
    </aside>
  </div>;
}
