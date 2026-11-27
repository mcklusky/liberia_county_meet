"use client";

import { useEffect, useState } from "react";
import { fixtures } from "@/lib/site-data";

type Category = { name: string; allocation: string };
type TicketDraft = { eventId: string; capacity: number; salesStart: string; salesEnd: string; entryStart: string; entryEnd: string; categories: Array<{ name: string; allocation: number }>; updatedAt: string };
const key = "lcm-ticket-config-drafts-v1";
const baseCategories = (): Category[] => [{ name: "General", allocation: "" }, { name: "VIP", allocation: "" }, { name: "Student", allocation: "" }, { name: "Complimentary", allocation: "" }];

export function TicketConfiguration() {
  const [eventId, setEventId] = useState(fixtures[0].id);
  const [capacity, setCapacity] = useState("");
  const [salesStart, setSalesStart] = useState("");
  const [salesEnd, setSalesEnd] = useState("");
  const [entryStart, setEntryStart] = useState("");
  const [entryEnd, setEntryEnd] = useState("");
  const [categories, setCategories] = useState<Category[]>(baseCategories);
  const [drafts, setDrafts] = useState<TicketDraft[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try { setDrafts(JSON.parse(localStorage.getItem(key) || "[]") as TicketDraft[]); } catch { setDrafts([]); }
  }, []);

  function setCategory(index: number, field: keyof Category, value: string) {
    setCategories((current) => current.map((category, i) => i === index ? { ...category, [field]: value } : category));
  }

  function saveDraft() {
    const totalCapacity = Number(capacity);
    if (!Number.isInteger(totalCapacity) || totalCapacity < 1) {
      setMessage("Enter a venue capacity greater than zero."); return;
    }
    const allocated = categories.filter((item) => item.name.trim()).map((item) => ({ name: item.name.trim(), allocation: Number(item.allocation) }));
    if (!allocated.length || allocated.some((item) => !Number.isInteger(item.allocation) || item.allocation < 0)) {
      setMessage("Give each named ticket category a whole-number allocation, including zero if needed."); return;
    }
    if (allocated.reduce((sum, item) => sum + item.allocation, 0) > totalCapacity) {
      setMessage("Ticket category allocations cannot exceed venue capacity."); return;
    }
    if (!salesStart || !salesEnd || new Date(salesEnd) <= new Date(salesStart)) {
      setMessage("Set a valid sales window with an end time after the start time."); return;
    }
    if (!entryStart || !entryEnd || new Date(entryEnd) <= new Date(entryStart)) {
      setMessage("Set a valid admission window with an end time after the start time."); return;
    }

    const draft: TicketDraft = { eventId, capacity: totalCapacity, salesStart, salesEnd, entryStart, entryEnd, categories: allocated, updatedAt: new Date().toISOString() };
    const next = [draft, ...drafts.filter((item) => item.eventId !== eventId)];
    localStorage.setItem(key, JSON.stringify(next));
    setDrafts(next);
    setMessage("Ticket configuration saved as a local draft. No inventory is reserved and checkout remains off.");
  }

  function loadDraft(draft: TicketDraft) {
    setEventId(draft.eventId); setCapacity(String(draft.capacity));
    setSalesStart(draft.salesStart); setSalesEnd(draft.salesEnd); setEntryStart(draft.entryStart); setEntryEnd(draft.entryEnd);
    setCategories(draft.categories.map((item) => ({ name: item.name, allocation: String(item.allocation) })));
    setMessage("Local draft loaded for editing.");
  }

  const eventLabel = (id: string) => { const item = fixtures.find((fixture) => fixture.id === id); return item ? `${item.home} vs ${item.away} · ${item.date}` : id; };

  return <div className="ticket-config-workspace">
    <section className="admin-panel"><h2>Ticket event draft</h2><div className="ticket-config-grid">
      <label>Event<select value={eventId} onChange={(event) => setEventId(event.target.value)}>{fixtures.map((item) => <option key={item.id} value={item.id}>{item.home} vs {item.away} · {item.date}</option>)}</select></label>
      <label>Venue capacity<input type="number" min="1" step="1" value={capacity} onChange={(event) => setCapacity(event.target.value)} placeholder="Set confirmed capacity" /></label>
    </div>
    <h3>Ticket categories and allocations</h3><div className="ticket-category-head"><span>Category</span><span>Seats allocated</span></div>
    {categories.map((category, index) => <div className="ticket-category-row" key={index}><input aria-label={`Category ${index + 1} name`} value={category.name} onChange={(event) => setCategory(index, "name", event.target.value)} /><input aria-label={`${category.name || `Category ${index + 1}`} seat allocation`} type="number" min="0" step="1" value={category.allocation} onChange={(event) => setCategory(index, "allocation", event.target.value)} placeholder="0" /></div>)}
    <div className="ticket-config-grid ticket-window-grid">
      <label>Sales start<input type="datetime-local" value={salesStart} onChange={(event) => setSalesStart(event.target.value)} /></label><label>Sales end<input type="datetime-local" value={salesEnd} onChange={(event) => setSalesEnd(event.target.value)} /></label>
      <label>Admission opens<input type="datetime-local" value={entryStart} onChange={(event) => setEntryStart(event.target.value)} /></label><label>Admission closes<input type="datetime-local" value={entryEnd} onChange={(event) => setEntryEnd(event.target.value)} /></label>
    </div>
    <div className="ticket-config-actions"><button className="action-button primary" onClick={saveDraft}>Save ticket draft</button><span>Prices and checkout are not configured.</span></div>
    {message && <p className="form-message" role="status">{message}</p>}
    </section>
    <section className="admin-panel"><h2>Saved event drafts</h2>{drafts.length ? <div className="ticket-draft-list">{drafts.map((draft) => <article key={draft.eventId}><div><b>{eventLabel(draft.eventId)}</b><small>{draft.capacity} venue seats · {draft.categories.reduce((sum, item) => sum + item.allocation, 0)} allocated</small></div><button className="action-button" onClick={() => loadDraft(draft)}>Edit draft</button></article>)}</div> : <div className="empty-state">No ticket event drafts saved in this browser.</div>}</section>
  </div>;
}
