"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { correctEvent, endMatch, recordEvent, startMatch, submitResult, type ActionResult } from "@/app/(staff)/official/actions";
import type { ConsoleState } from "@/lib/scoring";

const label: Record<string, string> = { kickoff: "Kick-off", goal: "Goal", yellow_card: "Yellow card", red_card: "Red card", substitution: "Substitution", full_time: "Full time", correction: "Correction" };
const icon: Record<string, string> = { kickoff: "▶", goal: "⚽", yellow_card: "🟨", red_card: "🟥", substitution: "⇄", full_time: "■", correction: "↺" };
const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export function ScoringConsole({ fixtureId, home, away, meta, initial }: { fixtureId: string; home: string; away: string; meta: string; initial: ConsoleState }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ text: string; error?: boolean } | null>(null);
  const [pending, start] = useTransition();
  const [now, setNow] = useState(() => Date.now());
  const [minuteOverride, setMinuteOverride] = useState("");
  const [correcting, setCorrecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  useEffect(() => { if (s.status !== "live") return; const t = setInterval(() => setNow(Date.now()), 15_000); return () => clearInterval(t); }, [s.status]);
  const autoMinute = s.kickoffAt ? String(Math.max(1, Math.floor((now - Date.parse(s.kickoffAt)) / 60_000) + 1)) : "1";
  const minute = minuteOverride.trim() || autoMinute;
  const corrected = useMemo(() => new Set(s.events.map((e) => e.correctionOfId).filter(Boolean)), [s.events]);
  const teamName = (side: "home" | "away" | null) => side === "home" ? home : side === "away" ? away : "";

  const [retry, setRetry] = useState<(() => void) | null>(null);
  function run(fn: () => Promise<ActionResult>, done: string) {
    start(async () => {
      try {
        const r = await fn();
        setRetry(null);
        if (r.ok) { setS(r.state); setMsg({ text: done }); setMinuteOverride(""); }
        else setMsg({ text: r.error, error: true });
      } catch {
        // Retry resends the same event id, so the server records it at most once.
        setRetry(() => () => run(fn, done));
        setMsg({ text: "Couldn't reach the server. Check your connection, then press Retry.", error: true });
      }
    });
  }
  // Each button press gets one id, reused if the same press is retried.
  const [pick, setPick] = useState<{ home: string; away: string }>({ home: "", away: "" });
  const tap = (type: string, side: "home" | "away") => {
    const cid = newId(); const pid = pick[side] || null;
    const who = (side === "home" ? s.homePlayers : s.awayPlayers).find((x) => x.id === pid)?.label;
    run(() => recordEvent(fixtureId, cid, type, side, minute, pid), `${label[type]} · ${who ?? teamName(side)} · ${minute}′`);
    setPick((p) => ({ ...p, [side]: "" }));
  };
  const PlayerPick = ({ side }: { side: "home" | "away" }) => {
    const list = side === "home" ? s.homePlayers : s.awayPlayers;
    return <select className="sc-pick" aria-label={`${teamName(side)} player`} value={pick[side]} onChange={(e) => setPick({ ...pick, [side]: e.target.value })}>
      <option value="">{list.length ? "Player (optional)" : "No approved roster"}</option>{list.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
    </select>;
  };

  const live = s.status === "live";
  const statusText: Record<string, string> = { scheduled: "Not started", ready: "Not started", live: "● Live", completed: "Full time — not submitted", result_submitted: "Submitted for approval", approved: "Approved", disputed: "Disputed" };

  return <div className="sc">
    <div className="sc-board">
      <div className="sc-top"><span>{meta}</span><b className={`sc-state sc-${s.status}`}>{statusText[s.status] ?? s.status}</b></div>
      <div className="sc-score">
        <div><span>{home}</span><strong>{s.homeScore}</strong></div>
        <i>{live ? `${autoMinute}′` : "–"}</i>
        <div><span>{away}</span><strong>{s.awayScore}</strong></div>
      </div>
    </div>

    {msg && <p className={`sc-msg${msg.error ? " sc-err" : ""}`} role="status">{msg.text}{retry && <button className="action-button primary sc-retry" disabled={pending} onClick={retry}>Retry</button>}</p>}
    {s.resultStatus === "voided" && s.reviewNote && <p className="sc-msg sc-err">Result was sent back by the approver: {s.reviewNote}. Correct the timeline and submit again.</p>}

    {(s.status === "scheduled" || s.status === "ready") && <button className="sc-big sc-go" disabled={pending} onClick={() => { const cid = newId(); run(() => startMatch(fixtureId, cid), "Match started. Good luck!"); }}>▶ Start match</button>}

    {live && <>
      <p className="sc-hint">Pick a player first (optional), then tap the event.</p>
      <div className="sc-picks"><PlayerPick side="home" /><PlayerPick side="away" /></div>
      <div className="sc-goals">
        <button disabled={pending} onClick={() => tap("goal", "home")}>⚽ Goal<br /><b>{home}</b></button>
        <button disabled={pending} onClick={() => tap("goal", "away")}>⚽ Goal<br /><b>{away}</b></button>
      </div>
      <div className="sc-events">
        {(["home", "away"] as const).map((side) => <div key={side}><h3>{teamName(side)}</h3>
          {["yellow_card", "red_card", "substitution"].map((t) => <button key={t} disabled={pending} onClick={() => tap(t, side)}>{icon[t]} {label[t]}</button>)}
        </div>)}
      </div>
      <label className="sc-minute">Minute <input inputMode="numeric" value={minuteOverride} onChange={(e) => setMinuteOverride(e.target.value)} placeholder={`${autoMinute} (auto)`} /><small>Leave blank to use the match clock, or type e.g. 45+2</small></label>
      <button className="sc-big sc-stop" disabled={pending} onClick={() => { if (confirm("End the match? You can still correct events before submitting.")) { const cid = newId(); run(() => endMatch(fixtureId, cid, minute), "Full time. Check the timeline, then submit the result."); } }}>■ End match</button>
    </>}

    {s.status === "completed" && <button className="sc-big sc-go" disabled={pending} onClick={() => run(() => submitResult(fixtureId), "Result submitted for approval.")}>Submit result {s.homeScore}–{s.awayScore} for approval</button>}

    <section className="sc-timeline"><h2>Match timeline</h2>
      {s.events.length ? [...s.events].reverse().map((e) => {
        const isCorrected = corrected.has(e.id);
        const canCorrect = (live || s.status === "completed") && !isCorrected && !["kickoff", "full_time", "correction"].includes(e.type);
        return <div key={e.id} className={`sc-row${e.type === "correction" ? " sc-row-fix" : ""}${isCorrected ? " sc-row-struck" : ""}`}>
          <time>{e.minute ?? ""}′</time><span className="sc-icon">{icon[e.type]}</span>
          <div><b>{label[e.type] ?? e.type}{e.side && ` · ${teamName(e.side)}`}</b>{e.player && <small className="sc-player">{e.player}</small>}{e.reason && <small>Corrects #{s.events.find((x) => x.id === e.correctionOfId)?.sequence}: {e.reason}</small>}</div>
          {isCorrected && <span className="correction-tag">Corrected</span>}
          {canCorrect && <button className="action-button" onClick={() => { setCorrecting(e.id); setReason(""); }}>Correct</button>}
          {correcting === e.id && <div className="correction-editor"><input value={reason} onChange={(ev) => setReason(ev.target.value)} placeholder="Why is this wrong? e.g. Goal disallowed, offside" autoFocus /><button className="action-button primary" disabled={pending} onClick={() => { const cid = newId(); run(() => correctEvent(fixtureId, cid, e.id, reason), "Correction saved. The original stays in the history."); setCorrecting(null); }}>Save</button><button className="action-button" onClick={() => setCorrecting(null)}>Cancel</button></div>}
        </div>;
      }) : <p className="muted-note">No events yet.</p>}
    </section>
    <p className="notice">Every entry is saved to the server immediately and appears on the public live page. Corrections never delete the original entry.</p>
  </div>;
}
