export type DemoAuditEntry = { id: string; actor: string; action: string; entity: string; details: string; reason: string; createdAt: string };
const key = "lcm-demo-audit-v1";

export function readDemoAudit(): DemoAuditEntry[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(key) || "[]") as DemoAuditEntry[]; } catch { return []; }
}

export function recordDemoAudit(entry: Omit<DemoAuditEntry, "id" | "actor" | "createdAt">) {
  const current = readDemoAudit();
  const next: DemoAuditEntry[] = [{ ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, actor: "Demo admin", createdAt: new Date().toISOString() }, ...current].slice(0, 500);
  localStorage.setItem(key, JSON.stringify(next));
  window.dispatchEvent(new Event("lcm-demo-audit-change"));
}
