"use client";

import { useEffect, useState } from "react";
import { fixtures } from "@/lib/site-data";
import { readDemoAnnouncements, type DemoAnnouncement } from "@/lib/demo-announcements";

export function DemoAnnouncementFeed() {
  const [items, setItems] = useState<DemoAnnouncement[]>([]);
  useEffect(() => {
    const update = () => setItems(readDemoAnnouncements().filter((item) => item.status === "published"));
    update();
    window.addEventListener("storage", update);
    window.addEventListener("lcm-demo-announcements-change", update);
    return () => { window.removeEventListener("storage", update); window.removeEventListener("lcm-demo-announcements-change", update); };
  }, []);
  if (!items.length) return null;
  return <section className="local-announcements"><div className="eyebrow">LOCAL DEMO PREVIEW · NOT OFFICIALLY PUBLISHED</div><div className="local-announcement-list">{items.map((item) => {
    const fixture = fixtures.find((entry) => entry.id === item.fixtureId);
    return <article key={item.id}><time>{new Date(item.updatedAt).toLocaleDateString()}</time><h2>{item.title}</h2>{fixture && <small>{fixture.home} vs {fixture.away} · {fixture.date}</small>}<p>{item.body}</p></article>;
  })}</div></section>;
}
