"use client";

import { useEffect, useState } from "react";
import { fixtures } from "@/lib/site-data";

type Shift = { id: string; eventId: string; agent: string; openingFloat: number; paperTally: number; openedAt: string };
type ClosedShift = Shift & { countedCash: number; closedAt: string; expectedCash: number; variance: number };
type Saved = { active: Shift | null; closed: ClosedShift[] };
const key = "lcm-agent-shift-worksheet-v1";
const blank: Saved = { active: null, closed: [] };
const readSaved = (): Saved => { try { return JSON.parse(localStorage.getItem(key) || "null") as Saved ?? blank; } catch { return blank; } };

export function AgentSales() {
  const [saved, setSaved] = useState<Saved>(blank);
  const [eventId, setEventId] = useState(fixtures[0].id);
  const [agent, setAgent] = useState("");
  const [opening, setOpening] = useState("");
  const [tally, setTally] = useState("");
  const [counted, setCounted] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { setSaved(readSaved()); }, []);
  function persist(next: Saved) { setSaved(next); localStorage.setItem(key, JSON.stringify(next)); }
  function startShift() {
    const float = Number(opening);
    if (!agent.trim() || !Number.isFinite(float) || float < 0) { setMessage("Enter an agent name and a valid opening cash float."); return; }
    const active: Shift = { id: `${Date.now()}`, eventId, agent: agent.trim(), openingFloat: float, paperTally: 0, openedAt: new Date().toISOString() };
    persist({ ...saved, active }); setOpening(""); setMessage("Shift worksheet opened in this browser. No tickets or sales were issued.");
  }
  function saveTally() {
    const amount = Number(tally);
    if (!saved.active || !Number.isFinite(amount) || amount < 0) { setMessage("Enter a valid cash sales total from the paper tally."); return; }
    const active = { ...saved.active, paperTally: amount };
    persist({ ...saved, active }); setTally(""); setMessage("Paper tally saved to the local shift worksheet.");
  }
  function closeShift() {
    const cash = Number(counted); const shift = saved.active;
    if (!shift || !Number.isFinite(cash) || cash < 0) { setMessage("Enter a valid counted cash amount to close the worksheet."); return; }
    const expectedCash = shift.openingFloat + shift.paperTally;
    const closed: ClosedShift = { ...shift, countedCash: cash, closedAt: new Date().toISOString(), expectedCash, variance: cash - expectedCash };
    persist({ active: null, closed: [closed, ...saved.closed].slice(0, 30) }); setCounted(""); setMessage("Shift worksheet closed and saved in this browser.");
  }
  const activeEvent = fixtures.find((item) => item.id === saved.active?.eventId);
  return <div className="agent-grid"><section className="panel"><div className="eyebrow">LOCAL SHIFT WORKSHEET</div><h2 className="section-title">{saved.active ? "Open cash shift" : "Start a shift worksheet"}</h2>
    {!saved.active ? <div className="agent-fields"><label>Agent name<input value={agent} onChange={(event) => setAgent(event.target.value)} placeholder="Name on paper shift record" /></label><label>Event<select value={eventId} onChange={(event) => setEventId(event.target.value)}>{fixtures.map((item) => <option key={item.id} value={item.id}>{item.home} vs {item.away} / {item.date}</option>)}</select></label><label>Opening cash float<input type="number" min="0" step="any" value={opening} onChange={(event) => setOpening(event.target.value)} placeholder="Amount / currency unconfirmed" /></label><button className="button-dark" onClick={startShift}>Open worksheet</button></div> : <div className="shift-workspace"><p className="muted-note"><b>{saved.active.agent}</b> / {activeEvent?.home} vs {activeEvent?.away}<br />Opened {new Date(saved.active.openedAt).toLocaleString()}</p><div className="agent-fields"><label>Cash sales total from paper tally<input type="number" min="0" step="any" value={tally} onChange={(event) => setTally(event.target.value)} placeholder="Manual tally only" /></label><button className="action-button" onClick={saveTally}>Save paper tally</button><label>Counted cash at close<input type="number" min="0" step="any" value={counted} onChange={(event) => setCounted(event.target.value)} placeholder="Enter closing cash count" /></label><button className="button-dark" onClick={closeShift}>Close shift worksheet</button></div><div className="shift-cash-summary"><span>Opening float</span><b>{saved.active.openingFloat}</b><span>Paper tally</span><b>{saved.active.paperTally}</b><span>Expected cash</span><b>{saved.active.openingFloat + saved.active.paperTally}</b></div></div>}
    {message && <p className="form-message" role="status">{message}</p>}</section><aside className="panel"><div className="eyebrow">SHIFT RECONCILIATION</div><h2 className="section-title">{saved.closed.length ? `${saved.closed.length} closed worksheets` : "No closed worksheets"}</h2><p className="intro-copy">This worksheet compares a manual paper tally with counted cash. Currency and agent identity are not verified.</p>{saved.closed.slice(0, 5).map((item) => <div className="shift-history-row" key={item.id}><b>{item.agent}</b><span>Expected {item.expectedCash} / Counted {item.countedCash}</span><strong className={item.variance === 0 ? "" : "variance-warning"}>Variance {item.variance > 0 ? "+" : ""}{item.variance}</strong><small>{new Date(item.closedAt).toLocaleString()}</small></div>)}</aside><p className="notice agent-disclaimer">Local cash reconciliation worksheet only. It does not record a sale, issue or validate tickets, collect payment, or replace supervisor sign-off.</p></div>;
}
