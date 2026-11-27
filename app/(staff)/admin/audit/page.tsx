import { AuditLog } from "@/components/audit-log";

export default function AuditPage() {
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">SECURITY & ACCOUNTABILITY</div><h1>Audit log</h1><p className="intro-copy">Fixture drafts, status changes and reschedules include the actor, action, time and reason in this local demo.</p></div></div><AuditLog /></div>;
}
