"use client";

import { useActionState, useState } from "react";
import { reviewResult, type ReviewState } from "@/app/(staff)/admin/results/actions";

export type InboxItem = {
  id: string; home: string; away: string; homeScore: number; awayScore: number; status: string; meta: string;
  submittedAt: string; submittedBy: string; reviewNote: string | null; reviewedAt: string | null;
  events: { id: string; minute: string | null; text: string; correction: boolean; struck: boolean }[];
};

function ReviewCard({ item, canReview, onDone }: { item: InboxItem; canReview: boolean; onDone: (msg: string) => void }) {
  const [state, action, pending] = useActionState(async (prev: ReviewState, fd: FormData) => {
    const r = await reviewResult(prev, fd);
    // The card leaves the pending list once reviewed, so report success to the parent banner.
    if (r?.ok) onDone(`${item.home} ${item.homeScore}–${item.awayScore} ${item.away}: ${r.ok}`);
    return r;
  }, undefined);
  return <article className="admin-panel rv-card">
    <div className="rv-head"><span className={`review-status ${item.status}`}>{item.status}</span><small>{item.meta}</small></div>
    <div className="rv-score"><b>{item.home}</b><strong>{item.homeScore}<i>–</i>{item.awayScore}</strong><b>{item.away}</b></div>
    <small className="muted-note">Submitted {new Date(item.submittedAt).toLocaleString("en-GB")} by {item.submittedBy}</small>
    <details className="review-event-details"><summary>Match timeline · {item.events.length} entries</summary>
      <div className="review-event-list">{item.events.map((e) => <div key={e.id} className={`${e.correction ? "review-correction" : ""}${e.struck ? " rv-struck" : ""}`}><time>{e.minute ?? ""}′</time><b>{e.text}</b></div>)}</div>
    </details>
    {canReview && !state?.ok && <form action={action} className="rv-form">
      <input type="hidden" name="resultId" value={item.id} />
      <label className="review-reason">Note <textarea name="note" rows={2} placeholder="Required to reject or dispute" /></label>
      <div className="review-actions">
        <button className="action-button primary" name="decision" value="approve" disabled={pending}>Approve</button>
        <button className="action-button danger" name="decision" value="reject" disabled={pending}>Send back</button>
        <button className="action-button" name="decision" value="dispute" disabled={pending}>Dispute</button>
      </div>
    </form>}
    {state?.error && <p className="form-message auth-alert" role="alert">{state.error}</p>}
    {state?.ok && <p className="form-message ok-message" role="status">{state.ok}</p>}
  </article>;
}

export function ResultInbox({ pending, reviewed, canReview }: { pending: InboxItem[]; reviewed: InboxItem[]; canReview: boolean }) {
  const [banner, setBanner] = useState<string | null>(null);
  return <div className="rv">
    {banner && <p className="form-message ok-message rv-banner" role="status">{banner}<button className="action-button" onClick={() => setBanner(null)}>Dismiss</button></p>}
    {pending.length ? <div className="rv-grid">{pending.map((i) => <ReviewCard key={i.id} item={i} canReview={canReview} onDone={setBanner} />)}</div>
      : <div className="empty-state"><b>Nothing waiting for approval.</b><p>Results appear here as soon as a match official submits them.</p></div>}
    {reviewed.length > 0 && <section className="admin-panel rv-history"><h2>Recently reviewed</h2>{reviewed.map((i) => <article key={i.id}>
      <span className={`review-status ${i.status}`}>{i.status === "voided" ? "sent back" : i.status}</span>
      <b>{i.home} {i.homeScore}–{i.awayScore} {i.away}</b>
      <small>{i.reviewedAt && new Date(i.reviewedAt).toLocaleString("en-GB")}{i.reviewNote && ` · ${i.reviewNote}`}</small>
    </article>)}</section>}
  </div>;
}
