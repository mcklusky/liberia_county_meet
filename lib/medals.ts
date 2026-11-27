import { champions } from "@/lib/site-data";

export type MedalRow = { county: string; gold: number; silver: number };

/** Gold = champion, silver = runner-up, across every sport in the recorded seasons. Sorted like a games medal table. */
export function medalTable(): MedalRow[] {
  const rows = new Map<string, MedalRow>();
  const add = (county: string | undefined, medal: "gold" | "silver") => {
    if (!county) return;
    const r = rows.get(county) ?? { county, gold: 0, silver: 0 };
    r[medal]++;
    rows.set(county, r);
  };
  for (const c of champions) {
    add(c.football, "gold"); add(c.footballRunnerUp, "silver");
    add(c.kickball, "gold"); add(c.kickballRunnerUp, "silver");
    add(c.basketball, "gold"); add(c.basketballRunnerUp, "silver");
  }
  return [...rows.values()].sort((a, b) => b.gold - a.gold || b.silver - a.silver || a.county.localeCompare(b.county));
}

export const medalSeasons = () => `${champions.at(-1)?.season} to ${champions[0]?.season}`;
