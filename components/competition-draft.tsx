"use client";

import { useEffect, useState } from "react";
import { counties, fixtures, season } from "@/lib/site-data";
import { recordDemoAudit } from "@/lib/demo-audit";

type Draft = { name: string; season: string; openingDate: string; format: string; sports: string[]; counties: string[]; divisions: string[]; venues: string[]; reason: string };
const key = "lcm-competition-draft-v1";
const sports = ["Football", "Basketball", "Kickball"];
const divisions = ["Men", "Women", "U-18"];
const formats = ["Group stage", "Round robin", "Knockout", "League"];
const venueList = [...new Set(fixtures.map((item) => item.venue))];
const base: Draft = { name: season.name, season: "2026/27", openingDate: "2026-12-05", format: "Group stage · four groups", sports, counties: counties.map((item) => item.slug), divisions, venues: venueList, reason: "" };

export function CompetitionDraft() {
  const [draft, setDraft] = useState<Draft>(base);
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    try { const value = localStorage.getItem(key); if (value) setDraft({ ...base, ...JSON.parse(value) as Partial<Draft> }); } catch { setMessage("Saved draft could not be read; showing the official snapshot."); }
  }, []);

  function toggle(field: "sports" | "counties" | "divisions", value: string) {
    setDraft((current) => ({ ...current, [field]: current[field].includes(value) ? current[field].filter((item) => item !== value) : [...current[field], value] }));
    setSaved(false);
  }

  function save() {
    if (!draft.name.trim() || !draft.openingDate || !draft.sports.length || !draft.counties.length || !draft.divisions.length || !draft.venues.length) { setMessage("Add a name, opening date, at least one sport, county, division and venue."); return; }
    if (!draft.reason.trim()) { setMessage("Add a reason for this competition draft change."); return; }
    localStorage.setItem(key, JSON.stringify(draft));
    recordDemoAudit({ action: "Competition draft updated", entity: draft.name, details: `${draft.season} · ${draft.sports.length} sports · ${draft.counties.length} counties · ${draft.format}`, reason: draft.reason.trim() });
    setDraft({ ...draft, reason: "" }); setSaved(true); setMessage("Competition draft saved in this browser. No public season information was changed.");
  }

  const updateVenues = (value: string) => { setDraft({ ...draft, venues: value.split("\n").map((item) => item.trim()).filter(Boolean) }); setSaved(false); };
  return <div className="competition-draft-workspace"><section className="admin-panel"><div className="draft-status-line"><span className="review-status pending">LOCAL DRAFT</span><small>Official season snapshot · 2026/27</small></div>
    <div className="competition-fields"><label>Competition name<input value={draft.name} maxLength={120} onChange={(event) => { setDraft({ ...draft, name: event.target.value }); setSaved(false); }} /></label><label>Season<input value={draft.season} maxLength={16} onChange={(event) => { setDraft({ ...draft, season: event.target.value }); setSaved(false); }} /></label><label>Opening date<input type="date" value={draft.openingDate} onChange={(event) => { setDraft({ ...draft, openingDate: event.target.value }); setSaved(false); }} /></label><label>Format<select value={draft.format} onChange={(event) => { setDraft({ ...draft, format: event.target.value }); setSaved(false); }}>{formats.map((item) => <option key={item}>{item}</option>)}<option value="Group stage · four groups">Group stage · four groups</option></select></label></div>
    <fieldset className="draft-check-group"><legend>Sports</legend>{sports.map((item) => <label key={item}><input type="checkbox" checked={draft.sports.includes(item)} onChange={() => toggle("sports", item)} />{item}</label>)}</fieldset>
    <fieldset className="draft-check-group"><legend>Participating counties · {draft.counties.length} selected</legend><div className="draft-county-grid">{counties.map((item) => <label key={item.slug}><input type="checkbox" checked={draft.counties.includes(item.slug)} onChange={() => toggle("counties", item.slug)} />{item.name}</label>)}</div></fieldset>
    <fieldset className="draft-check-group"><legend>Divisions</legend>{divisions.map((item) => <label key={item}><input type="checkbox" checked={draft.divisions.includes(item)} onChange={() => toggle("divisions", item)} />{item}</label>)}</fieldset>
    <label className="competition-venues">Venues · one per line<textarea rows={5} value={draft.venues.join("\n")} onChange={(event) => updateVenues(event.target.value)} /></label>
    <label className="competition-reason">Reason for draft change<input value={draft.reason} onChange={(event) => setDraft({ ...draft, reason: event.target.value })} placeholder="Why is this competition draft being changed?" /></label>
    <div className="ticket-config-actions"><button className="action-button primary" onClick={save}>Save competition draft</button><span>{saved ? "Saved locally" : "Unsaved changes"} · no public settings changed</span></div>{message && <p className="form-message" role="status">{message}</p>}
  </section><aside className="admin-notice"><b>Organizer review required</b><span>Competition ownership, rules, format, official participants, and publication are pending confirmation. This draft does not change the public season information.</span></aside></div>;
}
