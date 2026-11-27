import { notFound } from "next/navigation";
import { Kit } from "@/components/site/kit";
import { Flag, MatchRow, SectionHead } from "@/components/site/ui";
import { getCounty, getFixtures, getSquads, getStandings } from "@/lib/data";
import { footballTitles } from "@/lib/site-data";

export default async function CountyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const county = await getCounty(slug);
  if (!county) notFound();
  const [fixtures, tables, squads] = await Promise.all([getFixtures(), getStandings("football"), getSquads(slug)]);
  const theirs = fixtures.filter((f) => f.home === county.name || f.away === county.name);
  const table = tables[county.group] ?? [];
  const pos = table.findIndex((r) => r.name === county.name);
  const row = table[pos];
  const titles = footballTitles.find(([n]) => n === county.name)?.[1] ?? 0;
  const stats: [string, number | string][] = [["Played", row?.played ?? 0], ["Won", row?.wins ?? 0], ["Drawn", row?.draws ?? 0], ["Lost", row?.losses ?? 0], ["Points", row?.points ?? 0]];
  return <>
    <header className="cp">
      <div className="wrap cp-in">
        <Kit county={county.name} size={180} className="cp-kit" />
        <div>
          <p className="cp-group"><Flag name={county.name} size={26} />Group {county.group}</p>
          <h1>{county.name}</h1>
          <p className="cp-line">{row?.played ? `${ordinal(pos + 1)} in Group ${county.group} with ${row.points} points.` : "The table starts after the opening matches."} {titles > 0 && `${titles} national football ${titles === 1 ? "title" : "titles"}.`}</p>
        </div>
      </div>
    </header>
    <div className="wrap pg">
      <dl className="stats">{stats.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="note note-top">Men&apos;s football, 2026/27 group stage.</p>
      <section className="blk"><SectionHead title="Matches" link={["Full schedule", "/fixtures"]} />
        {theirs.length ? <div className="ml-rows">{theirs.map((f) => <MatchRow key={f.id} f={f} />)}</div> : <p className="note">No matches published for {county.name} yet.</p>}
      </section>
      <section className="blk"><SectionHead title="Squads" />
        {squads.length ? <div className="squads">{squads.map((s) => <div className="panel" key={s.sport}>
          <h3>{s.sport}{s.manager && <span>Manager: {s.manager}</span>}</h3>
          <ol className="squad">{s.players.map((p) => <li key={p.jersey + p.name}><Kit county={county.name} size={40} number={p.jersey} /><b>{p.name}</b><span>{p.position}</span></li>)}</ol>
        </div>)}</div> : <p className="note">Squads appear here once the organisers approve them.</p>}
      </section>
    </div>
  </>;
}

function ordinal(n: number) { return n + (["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th"); }
