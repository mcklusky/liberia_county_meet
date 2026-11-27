"use client";

import { useActionState, useState } from "react";
import { reviewRoster, type ReviewRosterState } from "@/app/(staff)/portal/actions";

export type RosterReviewItem = {
  teamId: string; county: string; sport: string; manager: string; version: number; approvedVersion: number | null; submittedAt: string | null; changeReason: string | null;
  players: { jersey: string; name: string; position: string; change: "added" | "same" }[];
  removed: { jersey: string; name: string }[];
  duplicates: { name: string; county: string; jersey: string | null }[];
};

function Card({ item, onDone }: { item: RosterReviewItem; onDone: (m: string) => void }) {
  const [state, action, pending] = useActionState(async (prev: ReviewRosterState, fd: FormData) => {
    const r = await reviewRoster(prev, fd);
    if (r?.ok) onDone(`${item.county} ${item.sport}: ${r.ok}`);
    return r;
  }, undefined);
  return <article className="admin-panel ri-card">
    <div className="rv-head"><span className="review-status submitted">{item.approvedVersion ? `Change · v${item.approvedVersion} → v${item.version}` : "New roster"}</span><small>{item.submittedAt && new Date(item.submittedAt).toLocaleString("en-GB")}</small></div>
    <h3>{item.county} <span>· {item.sport}</span></h3>
    <p className="muted-note">Manager: {item.manager || "—"} · {item.players.length} players</p>
    {item.changeReason && <p className="admin-notice"><b>County&apos;s reason</b><span>{item.changeReason}</span></p>}
    {item.duplicates.length > 0 && <div className="roster-duplicate-notice"><b>Possible duplicates — check before approving</b>{item.duplicates.map((d, i) => <small key={i}>{d.name} is also on {d.county}{d.jersey && ` (#${d.jersey})`}</small>)}</div>}
    <table className="standings ri-table"><thead><tr><th>#</th><th>PLAYER</th><th>POSITION</th></tr></thead><tbody>
      {item.players.map((p) => <tr key={p.jersey + p.name} className={p.change === "added" && item.approvedVersion ? "ri-added" : ""}><td>{p.jersey}</td><td>{p.name}{p.change === "added" && item.approvedVersion ? <em> new</em> : null}</td><td>{p.position || "—"}</td></tr>)}
      {item.removed.map((p) => <tr key={"x" + p.name} className="ri-removed"><td>{p.jersey}</td><td>{p.name} <em>removed</em></td><td /></tr>)}
    </tbody></table>
    <form action={action} className="rv-form">
      <input type="hidden" name="teamId" value={item.teamId} />
      <label className="review-reason">Note to the county <textarea name="note" rows={2} placeholder="Required when sending back" /></label>
      <div className="review-actions"><button className="action-button primary" name="decision" value="approve" disabled={pending}>Approve roster</button><button className="action-button danger" name="decision" value="reject" disabled={pending}>Send back</button></div>
    </form>
    {state?.error && <p className="form-message auth-alert" role="alert">{state.error}</p>}
  </article>;
}

export function RosterInbox({ pending, summary }: { pending: RosterReviewItem[]; summary: { county: string; sport: string; status: string; players: number }[] }) {
  const [banner, setBanner] = useState<string | null>(null);
  return <div>
    {banner && <p className="form-message ok-message rv-banner" role="status">{banner}<button className="action-button" onClick={() => setBanner(null)}>Dismiss</button></p>}
    {pending.length ? <div className="rv-grid">{pending.map((i) => <Card key={i.teamId + i.version} item={i} onDone={setBanner} />)}</div>
      : <div className="empty-state"><b>No rosters waiting for review.</b><p>Rosters appear here when a county submits them from the county portal.</p></div>}
    <section className="admin-panel ri-summary"><h2>All teams</h2><div className="ri-grid">{summary.map((s) => <div key={s.county + s.sport}><b>{s.county}</b><small>{s.sport}</small><span className={`review-status ro-${s.status}`}>{s.status === "draft" && !s.players ? "not started" : s.status}{s.players ? ` · ${s.players}` : ""}</span></div>)}</div></section>
  </div>;
}
