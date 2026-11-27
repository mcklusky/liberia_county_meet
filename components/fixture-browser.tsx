"use client";

import { useMemo, useState } from "react";
import type { Fixture } from "@/lib/site-data";
import { Empty, MatchList } from "@/components/site/ui";

const SPORTS = ["All", "Football", "Basketball", "Kickball"];
const GROUPS = ["All", "A", "B", "C", "D"];

export function FixtureBrowser({ fixtures }: { fixtures: Fixture[] }) {
  const [sport, setSport] = useState("All");
  const [group, setGroup] = useState("All");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return fixtures.filter((f) => (sport === "All" || f.sport === sport) && (group === "All" || f.group === group) && `${f.home} ${f.away} ${f.venue} ${f.city}`.toLowerCase().includes(q));
  }, [fixtures, sport, group, query]);
  const chips = (label: string, options: string[], value: string, set: (v: string) => void, fmt = (o: string) => o) =>
    <div className="chips" role="group" aria-label={label}>{options.map((o) => <button key={o} type="button" aria-pressed={value === o} onClick={() => set(o)}>{o === "All" ? `All ${label.toLowerCase()}` : fmt(o)}</button>)}</div>;
  return <>
    <div className="filters">
      {chips("Sports", SPORTS, sport, setSport)}
      {chips("Groups", GROUPS, group, setGroup, (g) => `Group ${g}`)}
      <label className="search"><span className="sr">Search by county or venue</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        <input type="search" placeholder="Search a county or venue" value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
    </div>
    <p className="count" role="status">{visible.length} {visible.length === 1 ? "match" : "matches"}</p>
    {visible.length ? <MatchList fixtures={visible} /> : <Empty title="No matches fit these filters"><button type="button" className="btn btn-line-dark" onClick={() => { setSport("All"); setGroup("All"); setQuery(""); }}>Clear filters</button></Empty>}
  </>;
}
