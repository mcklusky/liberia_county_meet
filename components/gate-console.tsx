"use client";

import { useEffect, useState, type FormEvent } from "react";
import { fixtures } from "@/lib/site-data";

const storageKey = "lcm-gate-demo-v1";
const passes: Record<string, { event: string; category: string; state: "valid" | "used" | "cancelled" }> = {
  "DEMO-1001": { event: "football-grandbassa-lofa", category: "Grandstand", state: "valid" },
  "DEMO-1002": { event: "football-grandbassa-lofa", category: "County stand", state: "used" },
  "DEMO-1003": { event: "football-grandbassa-lofa", category: "Youth", state: "cancelled" },
  "DEMO-2001": { event: "football-rivergee-gbarpolu", category: "Grandstand", state: "valid" },
};
type AdmissionRecord = { eventId: string; entrance: string; acceptedAt: string };
type ScanRecord = { code: string; eventId: string; accepted: boolean; note: string; entrance: string; checkedAt: string };
type SavedGateState = { admitted: Record<string, AdmissionRecord>; history: ScanRecord[] };
type ScanFeedback = { title: string; detail: string; state: "valid" | "invalid" | "used" };
const emptyState: SavedGateState = { admitted: {}, history: [] };

export function GateConsole() {
  const [fixtureId, setFixtureId] = useState(fixtures[0].id);
  const [code, setCode] = useState("");
  const [entrance, setEntrance] = useState("Main gate");
  const [saved, setSaved] = useState<SavedGateState>(emptyState);
  const [result, setResult] = useState<ScanFeedback | null>(null);

  useEffect(() => {
    const load = () => {
      try {
        const value = localStorage.getItem(storageKey);
        if (value) setSaved(JSON.parse(value) as SavedGateState);
      } catch { setSaved(emptyState); }
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let current = saved;
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) current = JSON.parse(stored) as SavedGateState;
    } catch { /* Keep the in-memory demo state if local storage is unavailable. */ }
    const normalized = code.trim().toUpperCase();
    const pass = passes[normalized];
    let feedback: ScanFeedback;
    let accepted = false;
    let note = "Unknown pass";
    if (!normalized || !pass) {
      feedback = { title: "Unknown ticket", detail: "No matching sample pass found.", state: "invalid" };
    } else if (pass.event !== fixtureId) {
      feedback = { title: "Wrong event", detail: "This pass is for another fixture.", state: "invalid" };
      note = "Wrong event";
    } else if (pass.state === "cancelled") {
      feedback = { title: "Cancelled ticket", detail: "This pass has been cancelled.", state: "invalid" };
      note = "Cancelled";
    } else if (pass.state === "used" || current.admitted[normalized]) {
      feedback = { title: "Already admitted", detail: "This pass has already been used.", state: "used" };
      note = "Duplicate scan";
    } else {
      feedback = { title: "Valid ticket · entry accepted", detail: `${pass.category} · ${entrance}`, state: "valid" };
      note = `${pass.category} · accepted`;
      accepted = true;
    }

    const now = new Date().toISOString();
    const next: SavedGateState = {
      admitted: accepted ? { ...current.admitted, [normalized]: { eventId: fixtureId, entrance, acceptedAt: now } } : current.admitted,
      history: [{ code: normalized || "(empty)", eventId: fixtureId, accepted, note, entrance, checkedAt: now }, ...current.history].slice(0, 100),
    };
    setSaved(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setResult(feedback);
    setCode("");
  }

  const fixture = fixtures.find((item) => item.id === fixtureId)!;
  const eventAdmissions = Object.values(saved.admitted).filter((item) => item.eventId === fixtureId).length;
  const recent = saved.history.filter((item) => item.eventId === fixtureId).slice(0, 8);

  return <div className="gate-console">
    <div className="gate-config">
      <label>Event<select value={fixtureId} onChange={(event) => { setFixtureId(event.target.value); setResult(null); }}>{fixtures.map((item) => <option key={item.id} value={item.id}>{item.home} vs {item.away} · {item.date}</option>)}</select></label>
      <label>Entrance<select value={entrance} onChange={(event) => setEntrance(event.target.value)}><option>Main gate</option><option>County stand</option><option>VIP entrance</option></select></label>
    </div>
    <div className="gate-grid">
      <section className="panel"><div className="camera-placeholder"><span>▦</span><small>Camera scanning becomes available when device permissions and a QR scanner are configured.</small></div>
        <form onSubmit={check}><label className="field-label" htmlFor="gate-code">MANUAL TICKET LOOKUP</label><div className="scan-form"><input id="gate-code" autoComplete="off" maxLength={40} value={code} onChange={(event) => setCode(event.target.value)} placeholder="DEMO-1001" /><button className="button-dark">Check pass →</button></div><small className="muted-note">Try DEMO-1001, DEMO-1002, DEMO-1003 or DEMO-2001.</small></form>
        {result && <div className={`scan-feedback ${result.state}`} role="status"><b>{result.title}</b><span>{result.detail}</span></div>}
      </section>
      <aside className="panel"><div className="eyebrow">ACTIVE EVENT</div><h2>{fixture.home} vs {fixture.away}</h2><p className="muted-note">{fixture.venue} · {fixture.city}</p>
        <div className="admit-total"><b>{eventAdmissions}</b><span>admitted for this event on this browser</span></div>
        <div className="eyebrow">RECENT CHECKS</div>{recent.length ? recent.map((item, index) => <div className="history-row detailed-history" key={`${item.checkedAt}-${index}`}><b>{item.code}</b><span className={item.accepted ? "accepted" : "rejected"}>{item.note}</span><small>{item.entrance} · {new Date(item.checkedAt).toLocaleTimeString()}</small></div>) : <p className="muted-note">No ticket checks yet.</p>}
      </aside>
    </div>
    <p className="notice">Demo admissions and scan history persist in this browser. They do not synchronize between devices and cannot prevent simultaneous scans; production requires authenticated devices and an atomic server-side admission check.</p>
  </div>;
}
