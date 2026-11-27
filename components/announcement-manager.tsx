"use client";

import { useEffect, useState, type FormEvent } from "react";
import { fixtures } from "@/lib/site-data";
import { readDemoAnnouncements, saveDemoAnnouncements, type DemoAnnouncement } from "@/lib/demo-announcements";
import { recordDemoAudit } from "@/lib/demo-audit";

export function AnnouncementManager() {
  const [items, setItems] = useState<DemoAnnouncement[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [fixtureId, setFixtureId] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { setItems(readDemoAnnouncements()); }, []);

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 5 || body.trim().length < 12) {
      setMessage("Add a clear title and at least a short sentence before saving the draft."); return;
    }
    const now = new Date().toISOString();
    const item: DemoAnnouncement = { id: `announcement-${Date.now()}`, title: title.trim(), body: body.trim(), fixtureId, status: "draft", createdAt: now, updatedAt: now };
    const next = [item, ...items];
    saveDemoAnnouncements(next); setItems(next); setTitle(""); setBody(""); setFixtureId("");
    recordDemoAudit({ action: "Announcement draft created", entity: item.title, details: item.fixtureId ? `Linked fixture ${item.fixtureId}` : "General competition update", reason: "Draft prepared for local review" });
    setMessage("Draft saved in this browser. It is not visible on the public news page yet.");
  }

  function toggle(item: DemoAnnouncement) {
    const status: "draft" | "published" = item.status === "draft" ? "published" : "draft";
    const next = items.map((row) => row.id === item.id ? { ...row, status, updatedAt: new Date().toISOString() } : row);
    saveDemoAnnouncements(next); setItems(next);
    recordDemoAudit({ action: status === "published" ? "Announcement added to local preview" : "Announcement removed from local preview", entity: item.title, details: status === "published" ? "Visible on this browser’s public news page" : "No longer visible in public preview", reason: "Local demo workflow; organizer publication is not connected" });
    setMessage(status === "published" ? "Announcement is visible in this browser’s public news preview only." : "Announcement returned to drafts.");
  }

  return <div className="announcement-manager">
    <section className="admin-panel"><h2>Prepare an announcement</h2><form className="announcement-form" onSubmit={create}>
      <label>Headline<input maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Schedule update or competition notice" /></label>
      <label>Related fixture<select value={fixtureId} onChange={(event) => setFixtureId(event.target.value)}><option value="">General announcement</option>{fixtures.map((item) => <option key={item.id} value={item.id}>{item.home} vs {item.away} · {item.date}</option>)}</select></label>
      <label>Announcement<textarea maxLength={1000} rows={5} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write the public update. Include the confirmed change and effective date." /></label>
      <div className="announcement-actions"><button className="action-button primary" type="submit">Save as draft</button><span>Drafts need review before local preview.</span></div>
    </form>{message && <p className="form-message" role="status">{message}</p>}</section>
    <section className="admin-panel"><h2>Announcement drafts and previews</h2>{items.length ? <div className="announcement-list">{items.map((item) => <article key={item.id}>
      <div className="announcement-status"><span className={`review-status ${item.status === "published" ? "approved" : "pending"}`}>{item.status === "published" ? "Local preview" : "Draft"}</span><time>{new Date(item.updatedAt).toLocaleString()}</time></div><h3>{item.title}</h3><p>{item.body}</p>{item.fixtureId && <small>Related fixture: {fixtures.find((fixture) => fixture.id === item.fixtureId)?.home} vs {fixtures.find((fixture) => fixture.id === item.fixtureId)?.away}</small>}
      <button className="action-button" onClick={() => toggle(item)}>{item.status === "draft" ? "Show in local preview" : "Return to draft"}</button>
    </article>)}</div> : <div className="empty-state">No announcement drafts saved in this browser.</div>}</section>
    <p className="notice">Local preview is only visible on this browser. Organizer accounts, approval, and official publication are not configured.</p>
  </div>;
}
