"use client";

import { useEffect, useMemo, useState } from "react";
import { fixtures as initialFixtures, counties } from "@/lib/site-data";
import { readDemoSchedule, writeDemoSchedule, type ManagedFixture, type DemoSchedule } from "@/lib/demo-schedule";
import { recordDemoAudit } from "@/lib/demo-audit";

type ScheduleStatus = "scheduled" | "postponed" | "cancelled" | "abandoned";
type ScheduleEdit = { id: string; date: string; time: string; venue: string; reason: string };

function toMinutes(value: string): number | null {
  const clock = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (clock) {
    let hour = Number(clock[1]) % 12;
    if (clock[3].toUpperCase() === "PM") hour += 12;
    return hour * 60 + Number(clock[2]);
  }
  const local = value.match(/^(\d{2}):(\d{2})$/);
  return local ? Number(local[1]) * 60 + Number(local[2]) : null;
}

function timeOverlaps(first: string, second: string) {
  const a = toMinutes(first);
  const b = toMinutes(second);
  if (a === null || b === null) return false;
  // Reserve a two-hour match window until sport-specific durations are approved.
  return a < b + 120 && b < a + 120;
}

export function FixtureManager() {
  const [added, setAdded] = useState<ManagedFixture[]>([]);
  const [overrides, setOverrides] = useState<Record<string, Partial<ManagedFixture>>>({});
  const [hydrated, setHydrated] = useState(false);
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [venue, setVenue] = useState("");
  const [date, setDate] = useState("2026-12-07");
  const [time, setTime] = useState("");
  const [warning, setWarning] = useState("");
  const [changeReason, setChangeReason] = useState("");
  const [edit, setEdit] = useState<ScheduleEdit | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [assignmentDrafts, setAssignmentDrafts] = useState<Record<string, string>>({});
  const [assignmentReason, setAssignmentReason] = useState("");

  useEffect(() => {
    const parsed = readDemoSchedule();
    setAdded(parsed.added);
    setOverrides(parsed.overrides);
    try { const saved = JSON.parse(localStorage.getItem("lcm-official-assignment-drafts-v1") || "{}"); setAssignments(saved); setAssignmentDrafts(saved); } catch { setAssignments({}); setAssignmentDrafts({}); }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeDemoSchedule({ added, overrides } satisfies DemoSchedule);
  }, [added, overrides, hydrated]);

  const rows = useMemo(() => [...added, ...initialFixtures.map((fixture) => ({ ...fixture, ...overrides[fixture.id] }))], [added, overrides]);
  const conflictFor = (candidate: Pick<ManagedFixture, "id" | "date" | "time" | "venue">) => rows.find((item) => {
    const status = item.managerStatus ?? "scheduled";
    return item.id !== candidate.id && status !== "cancelled" && status !== "postponed" && status !== "abandoned"
      && item.venue.trim().toLowerCase() === candidate.venue.trim().toLowerCase()
      && item.date === candidate.date && timeOverlaps(item.time, candidate.time);
  });

  function create() {
    if (!home || !away || !venue.trim() || !date || !time || home === away) {
      setWarning("Choose two different counties, a venue, date and local kickoff time.");
      return;
    }
    const candidate: ManagedFixture = { id: `draft-${Date.now()}`, sport: "Football", group: counties.find((c) => c.name === home)?.group || "A", home, away, date, time, venue: venue.trim(), city: "Liberia", status: "scheduled", managerStatus: "scheduled", local: true };
    const conflict = conflictFor(candidate);
    if (conflict) {
      setWarning(`Venue conflict: ${conflict.home} vs ${conflict.away} overlaps this two-hour slot at ${conflict.venue}.`);
      return;
    }
    setAdded((list) => [candidate, ...list]);
    recordDemoAudit({ action: "Fixture draft created", entity: `${home} vs ${away}`, details: `${date} · ${time} · ${venue.trim()}`, reason: "Local scheduling draft" });
    setWarning("Draft fixture saved in this browser. It has not been published to the public schedule.");
    setHome(""); setAway(""); setVenue(""); setTime("");
  }

  function updateStatus(fixture: ManagedFixture, status: ScheduleStatus) {
    if (!changeReason.trim()) {
      setWarning("Add a reason for this status change first.");
      return;
    }
    if (status === (fixture.managerStatus ?? "scheduled")) return;
    setOverrides((current) => ({ ...current, [fixture.id]: { ...current[fixture.id], managerStatus: status } }));
    recordDemoAudit({ action: "Fixture status changed", entity: `${fixture.home} vs ${fixture.away}`, details: `Status set to ${status}`, reason: changeReason.trim() });
    setWarning(`${fixture.home} vs ${fixture.away} marked ${status}. Change saved in this browser only.`);
    setChangeReason("");
  }

  function beginReschedule(fixture: ManagedFixture) {
    const existing = toMinutes(fixture.time);
    const timeValue = existing === null ? "" : `${String(Math.floor(existing / 60)).padStart(2, "0")}:${String(existing % 60).padStart(2, "0")}`;
    setEdit({ id: fixture.id, date: fixture.date, time: timeValue, venue: fixture.venue, reason: "" });
    setWarning("");
  }

  function saveReschedule() {
    if (!edit || !edit.date || !edit.time || !edit.venue.trim() || !edit.reason.trim()) {
      setWarning("Enter a date, kickoff time, venue and reason to reschedule this fixture.");
      return;
    }
    const current = rows.find((item) => item.id === edit.id);
    if (!current) return;
    const candidate = { ...current, date: edit.date, time: edit.time, venue: edit.venue.trim(), managerStatus: "scheduled" as const };
    const conflict = conflictFor(candidate);
    if (conflict) {
      setWarning(`Cannot reschedule: this two-hour slot overlaps ${conflict.home} vs ${conflict.away} at ${conflict.venue}.`);
      return;
    }
    if (current.local) setAdded((list) => list.map((item) => item.id === edit.id ? { ...item, date: candidate.date, time: candidate.time, venue: candidate.venue, managerStatus: "scheduled" } : item));
    else setOverrides((map) => ({ ...map, [edit.id]: { ...map[edit.id], date: candidate.date, time: candidate.time, venue: candidate.venue, managerStatus: "scheduled" } }));
    recordDemoAudit({ action: "Fixture rescheduled", entity: `${current.home} vs ${current.away}`, details: `${candidate.date} · ${candidate.time} · ${candidate.venue}`, reason: edit.reason.trim() });
    setWarning(`${current.home} vs ${current.away} rescheduled in this browser. The public schedule is unchanged.`);
    setEdit(null);
  }

  function saveAssignment(fixture: ManagedFixture) {
    const assigned = assignmentDrafts[fixture.id]?.trim() ?? "";
    if (!assignmentReason.trim()) { setWarning("Add a reason before saving an official assignment draft."); return; }
    const next = { ...assignments, [fixture.id]: assigned };
    if (!assigned) delete next[fixture.id];
    setAssignments(next); setAssignmentDrafts(next);
    localStorage.setItem("lcm-official-assignment-drafts-v1", JSON.stringify(next));
    recordDemoAudit({ action: assigned ? "Official assignment draft updated" : "Official assignment draft removed", entity: `${fixture.home} vs ${fixture.away}`, details: assigned || "No official assigned", reason: assignmentReason.trim() });
    setAssignmentReason(""); setWarning("Official assignment draft saved in this browser. It does not grant account access.");
  }

  return <>
    <div className="admin-panel fixture-admin-form"><h2>Create a draft fixture</h2><div className="admin-form-grid">
      <label>Home county<select value={home} onChange={(e) => setHome(e.target.value)}><option value="">Select county</option>{counties.map((c) => <option key={c.slug}>{c.name}</option>)}</select></label>
      <label>Away county<select value={away} onChange={(e) => setAway(e.target.value)}><option value="">Select county</option>{counties.map((c) => <option key={c.slug}>{c.name}</option>)}</select></label>
      <label>Venue<input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue name" /></label>
      <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label>Local kickoff<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
      <button className="action-button primary" onClick={create}>Add draft fixture</button>
    </div><p className="notice">Venue conflicts reserve two hours for each fixture. Confirmed sport-specific durations can replace this planning window.</p>{warning && <p className="form-message" role="status">{warning}</p>}</div>
    <div className="admin-panel"><label className="fixture-status-reason">Reason for status changes<input value={changeReason} onChange={(event) => setChangeReason(event.target.value)} placeholder="Required when postponing, cancelling or changing status" /></label></div>
    <div className="admin-panel"><h2>Fixture list</h2><div className="admin-fixture-list">{rows.map((item) => {
      const status = item.managerStatus ?? "scheduled";
      return <article key={item.id} className="fixture-admin-row"><span>{item.sport} · Group {item.group}</span><b>{item.home} <i>vs</i> {item.away}</b><small>{item.date} · {item.time} · {item.venue}, {item.city}</small>
        <div className="fixture-admin-actions"><label>Status<select aria-label={`Status for ${item.home} vs ${item.away}`} value={status} onChange={(event) => updateStatus(item, event.target.value as ScheduleStatus)}><option value="scheduled">Scheduled</option><option value="postponed">Postponed</option><option value="cancelled">Cancelled</option><option value="abandoned">Abandoned</option></select></label><button className="action-button" onClick={() => beginReschedule(item)}>Reschedule</button><em>{item.local ? "Draft · local" : "Provisional"}</em></div>
        <div className="fixture-official-assignment"><label>Official assignment draft<input value={assignmentDrafts[item.id] ?? assignments[item.id] ?? ""} onChange={(event) => setAssignmentDrafts({ ...assignmentDrafts, [item.id]: event.target.value })} placeholder="Name or email" /></label><button className="action-button" onClick={() => saveAssignment(item)}>Save assignment</button><label>Assignment reason<input value={assignmentReason} onChange={(event) => setAssignmentReason(event.target.value)} placeholder="Required reason for change" /></label>{assignments[item.id] && <span>Current draft: {assignments[item.id]}</span>}</div>
        {edit?.id === item.id && <div className="fixture-reschedule"><label>Date<input type="date" value={edit.date} onChange={(event) => setEdit({ ...edit, date: event.target.value })} /></label><label>Kickoff<input type="time" value={edit.time} onChange={(event) => setEdit({ ...edit, time: event.target.value })} /></label><label>Venue<input value={edit.venue} onChange={(event) => setEdit({ ...edit, venue: event.target.value })} /></label><label>Change reason<input value={edit.reason} onChange={(event) => setEdit({ ...edit, reason: event.target.value })} placeholder="Why is this being rescheduled?" /></label><button className="action-button primary" onClick={saveReschedule}>Save reschedule</button><button className="action-button" onClick={() => setEdit(null)}>Cancel</button></div>}
      </article>;
    })}</div></div>
  </>;
}
