"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveRoster, type RosterResult } from "@/app/(staff)/portal/actions";

type Player = { name: string; jersey: string; position: string };
export type RosterEditorProps = {
  teamId: string; county: string; sport: string; status: string; version: number; approvedVersion: number | null;
  managerName: string; reviewNote: string | null; positions: string[]; initial: Player[]; maxPlayers: number;
};

const blank = (): Player => ({ name: "", jersey: "", position: "" });
const statusText: Record<string, string> = { draft: "Draft — not sent yet", submitted: "Submitted — waiting for review", approved: "Approved", rejected: "Changes requested" };

export function TeamEntryForm(p: RosterEditorProps) {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>(p.initial.length ? p.initial : [blank(), blank(), blank()]);
  const [manager, setManager] = useState(p.managerName);
  const [reason, setReason] = useState("");
  const [res, setRes] = useState<RosterResult | null>(null);
  const [pending, start] = useTransition();
  const locked = p.status === "submitted";
  const isChange = p.approvedVersion != null;
  const filled = players.filter((x) => x.name.trim() || x.jersey.trim());

  const set = (i: number, k: keyof Player, v: string) => setPlayers(players.map((x, j) => j === i ? { ...x, [k]: v } : x));
  function send(intent: "draft" | "submit") {
    const partial = filled.find((x) => !x.name.trim() || !x.jersey.trim());
    if (partial) { setRes({ ok: false, error: "Each player row needs both a name and a jersey number (or clear the row)." }); return; }
    start(async () => {
      const r = await saveRoster({ teamId: p.teamId, managerName: manager, players: filled, intent, changeReason: reason });
      setRes(r);
      if (r.ok) { setReason(""); router.refresh(); }
    });
  }

  return <div className="ro">
    <div className="ro-head">
      <div><span className="h-eyebrow">{p.county} · {p.sport}</span><h2>Team roster</h2></div>
      <span className={`review-status ro-${p.status}`}>{statusText[p.status] ?? p.status}</span>
    </div>
    {p.status === "rejected" && p.reviewNote && <p className="form-message auth-alert"><b>Reviewer:</b> {p.reviewNote}</p>}
    {p.status === "approved" && <p className="form-message ok-message">Approved roster (version {p.approvedVersion}). Editing it creates a new version that needs approval again; the approved list stays in use until then.</p>}
    {isChange && p.status !== "approved" && <p className="muted-note">You&apos;re editing a change to the approved roster (version {p.approvedVersion} stays official until this is approved).</p>}

    <label className="ro-manager">Team manager<input value={manager} onChange={(e) => setManager(e.target.value)} disabled={locked} placeholder="Full name" maxLength={80} /></label>

    <div className="ro-table">
      <div className="ro-row ro-th"><span>#</span><span>Player full name</span><span>Position</span><span /></div>
      {players.map((x, i) => <div className="ro-row" key={i}>
        <input aria-label={`Jersey ${i + 1}`} inputMode="numeric" maxLength={2} value={x.jersey} onChange={(e) => set(i, "jersey", e.target.value.replace(/\D/g, ""))} disabled={locked} placeholder="#" />
        <input aria-label={`Player ${i + 1} name`} value={x.name} onChange={(e) => set(i, "name", e.target.value)} disabled={locked} placeholder="e.g. Musa Kamara" maxLength={80} />
        <select aria-label={`Player ${i + 1} position`} value={x.position} onChange={(e) => set(i, "position", e.target.value)} disabled={locked}><option value="">—</option>{p.positions.map((o) => <option key={o}>{o}</option>)}</select>
        <button type="button" className="ro-remove" aria-label={`Remove row ${i + 1}`} disabled={locked} onClick={() => setPlayers(players.filter((_, j) => j !== i))}>×</button>
      </div>)}
    </div>
    <div className="ro-tools">
      <button type="button" className="action-button" disabled={locked || players.length >= p.maxPlayers} onClick={() => setPlayers([...players, blank()])}>+ Add player</button>
      <span className="muted-note">{filled.length} of max {p.maxPlayers}</span>
    </div>

    {isChange && !locked && <label className="ro-reason">What changed since the approved roster? <small>required to submit</small><textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Replaced #9 (injured) with Joseph Flomo" /></label>}

    {res && !res.ok && <p className="form-message auth-alert" role="alert">{res.error}</p>}
    {res?.ok && <p className="form-message ok-message" role="status">{res.message}</p>}
    {res?.ok && res.duplicates.length > 0 && <div className="roster-duplicate-notice" role="status"><b>Possible duplicates — the reviewer will check these</b>{res.duplicates.map((d, i) => <small key={i}>{d.name} is also on {d.county}&apos;s roster{d.jersey && ` (#${d.jersey})`}</small>)}</div>}

    {!locked && <div className="ro-actions">
      <button className="action-button" disabled={pending} onClick={() => send("draft")}>Save draft</button>
      <button className="action-button primary" disabled={pending} onClick={() => send("submit")}>{pending ? "Sending…" : isChange ? "Submit change for review" : "Submit for review"}</button>
    </div>}
  </div>;
}
