"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CountyMark } from "@/components/fixture-card";

export function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);
  if (now === null) return <span className="cd">—</span>;
  const ms = Date.parse(to) - now;
  if (ms <= 0) return <span className="cd">Underway</span>;
  const d = Math.floor(ms / 86_400_000), h = Math.floor((ms % 86_400_000) / 3_600_000), m = Math.floor((ms % 3_600_000) / 60_000);
  return <span className="cd"><b>{d}</b>d <b>{h}</b>h <b>{m}</b>m</span>;
}

export type BoardRow = { id: string; day: string; time: string; sport: string; group: string; home: string; away: string; venue: string; city: string; official: string | null; status: string; score: string | null };

const chip = (s: string): [string, string] => s === "live" ? ["chip-live", "● Live"] : s === "postponed" ? ["chip-warn", "Postponed"] : s === "cancelled" ? ["chip-bad", "Cancelled"] : s === "result_submitted" ? ["chip-info", "Result in"] : s === "approved" ? ["chip-good", "Final"] : ["", "Scheduled"];

export function MatchBoard({ rows }: { rows: BoardRow[] }) {
  const sports = ["All", ...Array.from(new Set(rows.map((r) => r.sport)))];
  const [sport, setSport] = useState("All");
  const [onlyGaps, setOnlyGaps] = useState(false);
  const shown = rows.filter((r) => (sport === "All" || r.sport === sport) && (!onlyGaps || !r.official));
  const days = useMemo(() => Array.from(new Set(shown.map((r) => r.day))), [shown]);
  return <>
    <div className="mb-tools">
      <div className="seg" role="tablist" aria-label="Filter by sport">{sports.map((s) => <button key={s} role="tab" aria-selected={sport === s} className={sport === s ? "on" : ""} onClick={() => setSport(s)}>{s}<span>{s === "All" ? rows.length : rows.filter((r) => r.sport === s).length}</span></button>)}</div>
      <label className="mb-toggle"><input type="checkbox" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} /> Only unassigned</label>
    </div>
    {shown.length ? days.map((day) => <div key={day} className="mb-day">
      <div className="mb-day-h"><b>{day}</b><span>{shown.filter((r) => r.day === day).length} matches</span></div>
      {shown.filter((r) => r.day === day).map((r) => { const [cls, label] = chip(r.status); return <Link key={r.id} href={`/official/${r.id}`} className={`mb-row${r.status === "live" ? " is-live" : ""}`}>
        <span className="mb-time">{r.time}</span>
        <span className="mb-teams"><CountyMark name={r.home} size="small" /><b>{r.home}</b>{r.score ? <strong>{r.score}</strong> : <i>vs</i>}<b>{r.away}</b><CountyMark name={r.away} size="small" /></span>
        <span className="chip">{r.sport} · {r.group}</span>
        <span className="mb-venue" title={r.venue}>{r.city}</span>
        <span className="mb-off">{r.official ?? <span className="chip chip-warn">! Unassigned</span>}</span>
        <span className={`chip ${cls}`}>{label}</span>
      </Link>; })}
    </div>) : <p className="card-b muted-note">No matches for this filter.</p>}
  </>;
}

/** Single-series bar chart: matches per venue. One hue, value labels, hover tooltip. */
export function VenueChart({ data }: { data: { venue: string; city: string; count: number; sports: string }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.count));
  return <div className="vc" onMouseLeave={() => setHover(null)}>
    {data.map((d, i) => <div key={d.venue} className={`vc-row${hover === i ? " on" : ""}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} tabIndex={0} aria-label={`${d.venue}, ${d.city}: ${d.count} matches`}>
      <span className="vc-l">{d.city}</span>
      <span className="vc-track"><i style={{ width: `${(d.count / max) * 100}%` }} /></span>
      <span className="vc-v">{d.count}</span>
      {hover === i && <span className="vc-tip" role="tooltip"><b>{d.venue}</b>{d.city} · {d.count} matches<br />{d.sports}</span>}
    </div>)}
  </div>;
}
