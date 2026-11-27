import type { Fixture } from "@/lib/site-data";

export const demoScheduleKey = "lcm-fixture-schedule-demo-v1";
export type DemoScheduleStatus = "scheduled" | "postponed" | "cancelled" | "abandoned";
export type ManagedFixture = Fixture & { local?: boolean; managerStatus?: DemoScheduleStatus };
export type DemoSchedule = { added: ManagedFixture[]; overrides: Record<string, Partial<ManagedFixture>> };
const empty: DemoSchedule = { added: [], overrides: {} };

export function readDemoSchedule(): DemoSchedule {
  if (typeof window === "undefined") return empty;
  try {
    const value = localStorage.getItem(demoScheduleKey);
    if (!value) return empty;
    const parsed = JSON.parse(value) as Partial<DemoSchedule>;
    return { added: Array.isArray(parsed.added) ? parsed.added : [], overrides: parsed.overrides && typeof parsed.overrides === "object" ? parsed.overrides : {} };
  } catch { return empty; }
}

export function writeDemoSchedule(schedule: DemoSchedule) {
  localStorage.setItem(demoScheduleKey, JSON.stringify(schedule));
  window.dispatchEvent(new Event("lcm-demo-schedule-change"));
}

export function applyDemoSchedule(fixtures: Fixture[], schedule: DemoSchedule): Fixture[] {
  const added = schedule.added.map((item) => {
    const override = schedule.overrides[item.id];
    return { ...item, ...override, status: override?.managerStatus ?? item.managerStatus ?? item.status, demoDraft: true };
  });
  const updated = fixtures.map((fixture) => {
    const override = schedule.overrides[fixture.id];
    if (!override) return fixture;
    return { ...fixture, ...override, status: override.managerStatus ?? fixture.status, demoOverride: true };
  });
  return [...added, ...updated];
}
