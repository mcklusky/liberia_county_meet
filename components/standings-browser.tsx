"use client";

import { useState } from "react";
import Link from "next/link";
import { Flag } from "@/components/site/ui";
import { slugOf as slug } from "@/components/site/kit";
import type { StandingTeam } from "@/lib/standings";

export function StandingsBrowser({ tables }: { tables: Record<string, StandingTeam[]> }) {
  const [group, setGroup] = useState("A");
  const rows = tables[group] ?? [];
  const gd = (r: StandingTeam) => r.goalsFor - r.goalsAgainst;
  return <>
    <div className="seg" role="tablist" aria-label="Groups">{["A", "B", "C", "D"].map((g) =>
      <button key={g} role="tab" aria-selected={group === g} aria-controls="table" onClick={() => setGroup(g)}>Group {g}</button>)}</div>
    <div className="tbl-wrap" id="table" role="tabpanel">
      <table className="tbl">
        <caption className="sr">Group {group} standings</caption>
        <thead><tr><th scope="col" className="c-pos">#</th><th scope="col" className="c-team">County</th><th scope="col" title="Played">P</th><th scope="col" title="Won">W</th><th scope="col" title="Drawn">D</th><th scope="col" title="Lost">L</th><th scope="col" className="c-wide" title="Goals for">GF</th><th scope="col" className="c-wide" title="Goals against">GA</th><th scope="col" title="Goal difference">GD</th><th scope="col" className="c-pts">Pts</th></tr></thead>
        <tbody>{rows.map((r, i) => <tr key={r.teamId} className={i < 2 ? "qual" : undefined}>
          <td className="c-pos">{i + 1}</td>
          <td className="c-team"><Link href={`/counties/${slug(r.name)}`}><Flag name={r.name} size={24} />{r.name}</Link></td>
          <td>{r.played}</td><td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td className="c-wide">{r.goalsFor}</td><td className="c-wide">{r.goalsAgainst}</td>
          <td>{gd(r) > 0 ? `+${gd(r)}` : gd(r)}</td><td className="c-pts">{r.points}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <p className="note"><span className="key-qual" aria-hidden="true" /> Top two reach the quarter-finals, subject to the competition regulations.</p>
  </>;
}
