export type DemoAnnouncement = { id: string; title: string; body: string; fixtureId: string; status: "draft" | "published"; createdAt: string; updatedAt: string };
const key = "lcm-demo-announcements-v1";

export function readDemoAnnouncements(): DemoAnnouncement[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(key) || "[]") as DemoAnnouncement[]; } catch { return []; }
}

export function saveDemoAnnouncements(items: DemoAnnouncement[]) {
  localStorage.setItem(key, JSON.stringify(items));
  window.dispatchEvent(new Event("lcm-demo-announcements-change"));
}
