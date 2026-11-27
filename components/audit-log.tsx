"use client";

import { useEffect, useMemo, useState } from "react";
import { readDemoAudit, type DemoAuditEntry } from "@/lib/demo-audit";

export function AuditLog() {
  const [entries, setEntries] = useState<DemoAuditEntry[]>([]);
  const [query, setQuery] = useState("");
  useEffect(() => {
    const update = () => setEntries(readDemoAudit());
    update();
    window.addEventListener("storage", update);
    window.addEventListener("lcm-demo-audit-change", update);
    return () => { window.removeEventListener("storage", update); window.removeEventListener("lcm-demo-audit-change", update); };
  }, []);
  const visible = useMemo(() => entries.filter((item) => `${item.actor} ${item.action} ${item.entity} ${item.details} ${item.reason}`.toLowerCase().includes(query.toLowerCase())), [entries, query]);

  return <><div className="page-toolbar"><label><span className="visually-hidden">Search audit history</span><input className="search-field" placeholder="Search actions, fixtures, reasons" value={query} onChange={(event) => setQuery(event.target.value)} /></label><span className="audit-count">{visible.length} {visible.length === 1 ? "event" : "events"}</span></div>
    {visible.length ? <div className="audit-list">{visible.map((item) => <article className="audit-entry" key={item.id}><div className="audit-entry-top"><b>{item.action}</b><time>{new Date(item.createdAt).toLocaleString()}</time></div><div className="audit-entity">{item.entity}</div><p>{item.details}</p><div className="audit-entry-reason"><b>Reason</b><span>{item.reason}</span></div><small>Recorded by {item.actor} · local browser demo</small></article>)}</div> : <div className="empty-state"><b>{entries.length ? "No matching audit events." : "No local audit events yet."}</b><p>Fixture drafts, status changes and reschedules will appear here with their recorded reason.</p></div>}
  </>;
}
