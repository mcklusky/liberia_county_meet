"use client";

import { useState } from "react";
import { CountyMark } from "@/components/fixture-card";
import type { StandingTeam } from "@/lib/standings";

export function StandingsBrowser({ tables }: { tables: Record<string, StandingTeam[]> }) {
  const [group, setGroup] = useState("A");
  const table = tables[group] ?? [];
  const gd = (r: StandingTeam) => r.goalsFor - r.goalsAgainst;
  return <>
    <div className="tab-row" role="tablist" aria-label="Standings groups">{["A", "B", "C", "D"].map((g) => <button className={`tab-button ${group === g ? "active" : ""}`} role="tab" aria-selected={group === g} onClick={() => setGroup(g)} key={g}>Group {g}</button>)}</div>
    <div className="panel table-scroll"><table className="standings"><thead><tr><th>POS</th><th>COUNTY</th><th>PLD</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>PTS</th></tr></thead>
      <tbody>{table.map((r, i) => <tr key={r.teamId}><td>{i + 1}</td><td><CountyMark name={r.name} size="small" />{r.name}</td><td>{r.played}</td><td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td>{r.goalsFor}</td><td>{r.goalsAgainst}</td><td>{gd(r) > 0 ? `+${gd(r)}` : gd(r)}</td><td><b>{r.points}</b></td></tr>)}</tbody></table></div>
    <p className="notice">Built from approved results only. The top two in each group advance to the quarter-finals, subject to official competition regulations.</p>
  </>;
}
