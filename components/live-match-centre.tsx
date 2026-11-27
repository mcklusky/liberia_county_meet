"use client";

import { useEffect, useState } from "react";
import { fixtures } from "@/lib/site-data";
type Event = { id: number; minute: number; team: string; type: string; correctsEventId?: number };
type Session = { state: string; events: Event[]; startAt: number | null };
type Result = { id: string; home: string; away: string; homeScore: number; awayScore: number; status: string; submittedAt: string };
const sessionsKey = "lcm-live-match-sessions-v1";
export function LiveMatchCentre() {
  const [sessions, setSessions] = useState<Record<string, Session>>({});
  const [results, setResults] = useState<Result[]>([]);
  useEffect(() => {
    const load = () => {
      try { setSessions(JSON.parse(localStorage.getItem(sessionsKey) || "{}") as Record<string, Session>); } catch { setSessions({}); }
      try { setResults(JSON.parse(localStorage.getItem("lcm-results-demo") || "[]") as Result[]); } catch { setResults([]); }
    };
    load(); window.addEventListener("storage", load); window.addEventListener("lcm-live-session-change", load);
    return () => { window.removeEventListener("storage", load); window.removeEventListener("lcm-live-session-change", load); };
  }, []);
  const live = fixtures.filter((item) => sessions[item.id]?.state === "live");
  const approved = results.filter((item) => item.status === "approved").sort((a,b) => b.submittedAt.localeCompare(a.submittedAt));
  return <div className="live-centre-content">{live.length ? <div className="fixture-grid">{live.map((fixture) => {
    const session = sessions[fixture.id]; const corrected = new Set(session.events.flatMap((item) => item.correctsEventId ? [item.correctsEventId] : []));
    const home = session.events.filter((item) => item.type === "Goal" && item.team === fixture.home && !corrected.has(item.id)).length;
    const away = session.events.filter((item) => item.type === "Goal" && item.team === fixture.away && !corrected.has(item.id)).length;
    return <article className="live-score-card" key={fixture.id}><div className="live-score-kicker"><span className="pulse-dot"/> LIVE / {fixture.sport} / Group {fixture.group}</div><div className="live-score-teams"><b>{fixture.home}</b><strong>{home} : {away}</strong><b>{fixture.away}</b></div><div className="live-score-venue">{fixture.venue} / {fixture.city}</div><div className="live-events">{session.events.filter((item) => item.type !== "Correction" && !corrected.has(item.id)).slice(-5).reverse().map((item) => <span key={item.id}>{item.minute}′ / {item.type} / {item.team}</span>)}</div></article>;
  })}</div> : <div className="empty-state"><b>No local matches are live right now.</b><p>When an official starts a match in the local scoring demo, its score and match events will appear here on this browser.</p></div>}
    <section className="admin-panel live-approved-results"><div className="access-list-heading"><h2>Approved results</h2><span>{approved.length} published locally</span></div>{approved.length ? approved.map((item) => <article key={item.id}><span>{item.home}</span><b>{item.homeScore} — {item.awayScore}</b><span>{item.away}</span><small>{new Date(item.submittedAt).toLocaleDateString()}</small></article>) : <p className="muted-note">No locally approved results yet.</p>}</section>
    <p className="notice">Scores and approvals are demo data stored in this browser. They are not broadcast to other devices or published as official results.</p></div>;
}
