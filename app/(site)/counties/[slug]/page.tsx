import { notFound } from "next/navigation";
import { CountyMark, FixtureCard } from "@/components/fixture-card";
import { getCounty, getFixtures, getSquads, getStandings } from "@/lib/data";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";

export default async function CountyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const county = await getCounty(slug);
  if (!county) notFound();
  const [fixtures, tables, squads] = await Promise.all([getFixtures(), getStandings("football"), getSquads(slug)]);
  const theirs = fixtures.filter((f) => f.home === county.name || f.away === county.name);
  const table = tables[county.group] ?? [];
  const pos = table.findIndex((r) => r.name === county.name);
  const row = table[pos];
  return <section className="page-wrap">
    <div className="county-profile-hero"><CountyMark name={county.name} /><div><div className="eyebrow">GROUP {county.group} · 2026 / 27 SEASON</div><h1>{county.name}</h1><p>{row?.played ? `${ordinal(pos + 1)} in Group ${county.group} · ${row.points} pts` : "Standings begin after the opening fixtures"}</p></div></div>
    <div className="feature-grid county-detail-grid">
      <div className="panel"><div className="eyebrow">GROUP {county.group} · MEN&apos;S FOOTBALL</div><h2 className="section-title">Season stats</h2>
        <div className="stat-summary"><span><b>{row?.played ?? 0}</b>Played</span><span><b>{row?.wins ?? 0}</b>Wins</span><span><b>{row?.draws ?? 0}</b>Draws</span><span><b>{row?.losses ?? 0}</b>Losses</span><span><b>{row?.points ?? 0}</b>Points</span></div></div>
      <div className="panel" id="fixtures"><div className="eyebrow">ALL SPORTS</div><h2 className="section-title">Matches</h2>
        {theirs.length ? <div className="fixture-list">{theirs.map((f) => <FixtureCard fixture={f} key={f.id} />)}</div> : <p className="intro-copy">No fixtures published for this county yet.</p>}</div>
    </div>
    <section className="county-squads"><div className="section-heading"><h2 className="section-title">Squads</h2></div>{squads.length ? <div className="squad-grid">{squads.map((s) => <div className="panel" key={s.sport}><div className="eyebrow">{s.sport.toUpperCase()}{s.manager && ` · MANAGER ${s.manager.toUpperCase()}`}</div><ol className="squad-list">{s.players.map((p) => <li key={p.jersey + p.name}><b>{p.jersey}</b><span>{p.name}</span><small>{p.position}</small></li>)}</ol></div>)}</div> : <p className="muted-note">No approved squads published yet.</p>}</section>
    <p className="notice">Squads and fixtures are provisional until confirmed by the organisers.</p>
  <AdBanner ad={ads.county} className="ad-inline" /></section>;
}

function ordinal(n: number) { return n + (["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] ?? "th"); }
