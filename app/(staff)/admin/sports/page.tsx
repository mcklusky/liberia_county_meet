"use client";

import { useEffect, useState } from "react";
import { recordDemoAudit } from "@/lib/demo-audit";

type SportRule = { name: string; enabled: boolean; divisions: string; scoring: string; tieBreak: string };
const key = "lcm-sport-rules-draft-v1";
const starter: SportRule[] = [
  { name: "Football", enabled: true, divisions: "Men, Women, U-18", scoring: "Goals determine the match score.", tieBreak: "Pending organizer confirmation" },
  { name: "Basketball", enabled: true, divisions: "Men, Women", scoring: "Points determine the match score.", tieBreak: "Pending organizer confirmation" },
  { name: "Kickball", enabled: true, divisions: "Men, Women", scoring: "Runs determine the match score.", tieBreak: "Pending organizer confirmation" },
];

export default function SportsAdminPage() {
  const [rules, setRules] = useState(starter);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try { const value = localStorage.getItem(key); if (value) setRules(JSON.parse(value) as SportRule[]); }
    catch { setMessage("Saved local rules could not be read; showing the provisional defaults."); }
  }, []);
  function update(index: number, field: keyof SportRule, value: string | boolean) {
    setRules((current) => current.map((item, i) => i === index ? { ...item, [field]: value } : item));
    setSaved(false);
  }
  function save() {
    if (!reason.trim()) { setMessage("Add a reason for changing the sport rules draft."); return; }
    localStorage.setItem(key, JSON.stringify(rules));
    recordDemoAudit({ action: "Sport rules draft updated", entity: "Sports & divisions", details: `${rules.filter((item) => item.enabled).length} enabled sports`, reason: reason.trim() });
    setReason(""); setSaved(true); setMessage("Rules draft saved in this browser. Official rules and public pages are unchanged.");
  }
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">SPORT CONFIGURATION</div><h1>Sports & divisions</h1><p className="intro-copy">Prepare a local rules draft for organizer review.</p></div></div>
    <div className="sports-draft-list">{rules.map((sport, index) => <section className="admin-panel sports-draft-card" key={sport.name}>
      <div className="sports-draft-head"><h2>{sport.name}</h2><label className="sports-enabled"><input type="checkbox" checked={sport.enabled} onChange={(event) => update(index, "enabled", event.target.checked)} /> Included in draft</label></div>
      <label>Divisions, separated by commas<input value={sport.divisions} onChange={(event) => update(index, "divisions", event.target.value)} /></label>
      <label>Scoring summary<textarea rows={2} value={sport.scoring} onChange={(event) => update(index, "scoring", event.target.value)} /></label>
      <label>Tie-break rule<textarea rows={2} value={sport.tieBreak} onChange={(event) => update(index, "tieBreak", event.target.value)} /></label>
      <span className="pill pending">Organizer confirmation required</span>
    </section>)}</div>
    <section className="admin-panel sports-draft-save"><label>Reason for draft change<input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Why are these draft settings being changed?" /></label><div className="ticket-config-actions"><button className="action-button primary" onClick={save}>Save sport rules draft</button><span>{saved ? "Saved locally" : "Unsaved changes"} / public settings unchanged</span></div>{message && <p className="form-message" role="status">{message}</p>}</section>
    <div className="admin-notice"><b>Official rules are not confirmed</b><span>Scoring, match duration, substitutions, eligibility, tie-breaks and division structure must be approved by the competition organizer before use.</span></div>
  </div>;
}
