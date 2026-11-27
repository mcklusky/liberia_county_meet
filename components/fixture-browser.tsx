"use client";

import { useMemo, useState } from "react";
import { FixtureCard } from "@/components/fixture-card";
import type { Fixture } from "@/lib/site-data";

export function FixtureBrowser({ fixtures }: { fixtures: Fixture[] }) {
  const [sport, setSport] = useState("All sports");
  const [group, setGroup] = useState("All groups");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => fixtures.filter((f) => (sport === "All sports" || f.sport === sport) && (group === "All groups" || f.group === group) && `${f.home} ${f.away} ${f.venue} ${f.city}`.toLowerCase().includes(query.toLowerCase())), [fixtures, sport, group, query]);
  return <>
    <div className="page-toolbar">
      <label><span className="visually-hidden">Sport</span><select className="filter-select" value={sport} onChange={(e) => setSport(e.target.value)}><option>All sports</option><option>Football</option><option>Basketball</option><option>Kickball</option></select></label>
      <label><span className="visually-hidden">Group</span><select className="filter-select" value={group} onChange={(e) => setGroup(e.target.value)}><option>All groups</option>{["A", "B", "C", "D"].map((v) => <option key={v} value={v}>Group {v}</option>)}</select></label>
      <label><span className="visually-hidden">Search counties and venues</span><input className="search-field" placeholder="Search county or venue" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
    </div>
    {visible.length ? <div className="fixture-grid">{visible.map((f) => <FixtureCard key={f.id} fixture={f} />)}</div> : <div className="empty-state">No fixtures match those filters.</div>}
  </>;
}
