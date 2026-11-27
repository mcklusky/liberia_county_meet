"use client";

import { useActionState, useState } from "react";
import { assignOfficial, createFixture, updateFixture } from "./actions";

type Opt = { id: string; name: string };
export type AdminFixture = { id: string; slug: string; sport: string; group: string; home: string; away: string; date: string; time: string; venueId: string; status: string; editable: boolean; publicStatus: string; officialId: string; canAssign: boolean };

function AssignOfficial({ f, officials }: { f: AdminFixture; officials: Opt[] }) {
  const [state, action, pending] = useActionState(assignOfficial, undefined);
  return <form action={action} className="fx-assign">
    <input type="hidden" name="fixtureId" value={f.id} />
    <label>Referee / scorer<select name="userId" defaultValue={f.officialId}><option value="">— Not assigned —</option>{officials.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>
    <button className="action-button" disabled={pending}>{pending ? "Saving…" : "Assign"}</button>
    <Msg state={state} />
    {!officials.length && <small className="muted-note">No match officials yet — create one in Users &amp; roles.</small>}
  </form>;
}

function Msg({ state }: { state?: { error?: string; ok?: string } }) {
  if (state?.error) return <p className="form-message auth-alert" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="form-message ok-message" role="status">{state.ok}</p>;
  return null;
}

export function FixtureRow({ f, venues, officials }: { f: AdminFixture; venues: Opt[]; officials: Opt[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateFixture, undefined);
  return <article className="fx-row">
    <div className="fx-summary">
      <div><b>{f.home} <i>vs</i> {f.away}</b><small>{f.sport} · Group {f.group} · {f.date} · {f.time || "TBA"} · {venues.find((v) => v.id === f.venueId)?.name}</small></div>
      <span className={`review-status fx-${f.status}`}>{f.status.replace("_", " ")}</span>
      {f.editable ? <button className="action-button" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? "Close" : "Edit"}</button> : <small className="muted-note">Locked — match underway or finished</small>}
    </div>
    {f.canAssign && <AssignOfficial f={f} officials={officials} />}
    {open && <form action={action} className="fx-edit">
      <input type="hidden" name="id" value={f.id} />
      <label>Date<input type="date" name="date" defaultValue={f.date} required /></label>
      <label>Kick-off <small>(blank = TBA)</small><input type="time" name="time" defaultValue={f.time} /></label>
      <label>Venue<select name="venueId" defaultValue={f.venueId}>{venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
      <label>Status<select name="status" defaultValue={["scheduled", "postponed", "cancelled", "abandoned"].includes(f.status) ? f.status : "scheduled"}><option value="scheduled">Scheduled</option><option value="postponed">Postponed</option><option value="cancelled">Cancelled</option><option value="abandoned">Abandoned</option></select></label>
      <label className="fx-reason">Reason for change <small>(saved to audit log)</small><input name="reason" required minLength={5} placeholder="e.g. Pitch waterlogged, moved to Sunday" /></label>
      <div className="fx-actions"><button className="action-button primary" disabled={pending}>{pending ? "Publishing…" : "Save & publish"}</button><Msg state={state} /></div>
    </form>}
  </article>;
}

export function NewFixtureForm({ sports, counties, venues }: { sports: Opt[]; counties: (Opt & { group: string })[]; venues: Opt[] }) {
  const [state, action, pending] = useActionState(createFixture, undefined);
  const [group, setGroup] = useState("A");
  const inGroup = counties.filter((c) => c.group === group);
  return <form action={action} className="admin-panel fx-new">
    <h2>Add a fixture</h2>
    <div className="fx-grid">
      <label>Sport<select name="sportId" required>{sports.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <label>Group<select name="groupCode" value={group} onChange={(e) => setGroup(e.target.value)}>{["A", "B", "C", "D"].map((g) => <option key={g} value={g}>Group {g}</option>)}</select></label>
      <label>Home county<select name="homeCountyId" key={`h${group}`} required>{inGroup.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Away county<select name="awayCountyId" key={`a${group}`} defaultValue={inGroup[1]?.id} required>{inGroup.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Date<input type="date" name="date" required defaultValue="2026-12-12" /></label>
      <label>Kick-off <small>(blank = TBA)</small><input type="time" name="time" /></label>
      <label className="fx-wide">Venue<select name="venueId" required>{venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
    </div>
    <div className="fx-actions"><button className="action-button primary" disabled={pending}>{pending ? "Adding…" : "Add & publish fixture"}</button><Msg state={state} /></div>
  </form>;
}
