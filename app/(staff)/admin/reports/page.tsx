"use client";

import { useEffect, useMemo, useState } from "react";
import { fixtures } from "@/lib/site-data";

type Admission = { eventId: string; entrance: string; acceptedAt: string };
type Scan = { code: string; eventId: string; accepted: boolean; note: string; entrance: string; checkedAt: string };
type GateState = { admitted: Record<string, Admission>; history: Scan[] };
const key = "lcm-gate-demo-v1";
const empty: GateState = { admitted: {}, history: [] };

export default function ReportsPage() {
  const [gate, setGate] = useState(empty);
  const [eventId, setEventId] = useState("all");
  useEffect(() => {
    const load = () => { try { setGate(JSON.parse(localStorage.getItem(key) || "null") as GateState ?? empty); } catch { setGate(empty); } };
    load(); window.addEventListener("storage", load); window.addEventListener("lcm-gate-change", load);
    return () => { window.removeEventListener("storage", load); window.removeEventListener("lcm-gate-change", load); };
  }, []);
  const scans = useMemo(() => eventId === "all" ? gate.history : gate.history.filter((item) => item.eventId === eventId), [gate, eventId]);
  const admissions = useMemo(() => Object.entries(gate.admitted).filter(([, item]) => eventId === "all" || item.eventId === eventId), [gate, eventId]);
  const accepted = scans.filter((item) => item.accepted).length;
  const declined = scans.length - accepted;
  const eventName = (id: string) => { const item = fixtures.find((fixture) => fixture.id === id); return item ? `${item.sport}: ${item.home} vs ${item.away}` : id; };
  function exportCsv() {
    const rows = [["Record", "Event", "Code", "Entrance", "Outcome", "Time"], ...scans.map((item) => ["Scan", eventName(item.eventId), item.code, item.entrance, item.note, item.checkedAt]), ...admissions.map(([code, item]) => ["Admission", eventName(item.eventId), code, item.entrance, "Accepted", item.acceptedAt])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "lcm-demo-operations-report.csv"; anchor.click(); URL.revokeObjectURL(url);
  }
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">OPERATIONS & FINANCE</div><h1>Reports</h1><p className="intro-copy">Review gate activity recorded in this browser and export a CSV.</p></div></div>
    <div className="report-toolbar"><label>Event scope<select value={eventId} onChange={(event) => setEventId(event.target.value)}><option value="all">All events</option>{fixtures.map((item) => <option key={item.id} value={item.id}>{item.sport}: {item.home} vs {item.away}</option>)}</select></label><button className="action-button primary" onClick={exportCsv}>Export CSV</button></div>
    <div className="report-metrics"><article><small>Admissions</small><b>{admissions.length}</b><span>accepted in this browser</span></article><article><small>Scan checks</small><b>{scans.length}</b><span>including repeat and invalid attempts</span></article><article><small>Accepted checks</small><b>{accepted}</b><span>sample pass validations</span></article><article><small>Declined checks</small><b>{declined}</b><span>invalid, wrong event or repeat</span></article></div>
    <section className="admin-panel reports-activity"><div className="access-list-heading"><h2>Recent scan activity</h2><span>{scans.length} records</span></div>{scans.length ? scans.slice(0, 50).map((item, index) => <article key={`${item.checkedAt}-${index}`}><div><b>{item.code}</b><span>{eventName(item.eventId)} / {item.entrance}</span><small>{item.note} / {new Date(item.checkedAt).toLocaleString()}</small></div><span className={`review-status ${item.accepted ? "approved" : "rejected"}`}>{item.accepted ? "Accepted" : "Declined"}</span></article>) : <p className="muted-note">No scans recorded in this browser yet. The gate scanner demo has sample pass codes.</p>}</section>
    <div className="admin-notice"><b>Local demo data only</b><span>Reports reflect this browser’s sample scan and admission records. They are not synchronized or verified. Ticket sales, payment revenue, refunds, and reconciliation are not connected.</span></div>
  </div>;
}
