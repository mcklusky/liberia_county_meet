import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { CountyMark, FixtureCard } from "@/components/fixture-card";
import { getFixtures, getMatchEvents } from "@/lib/data";
import { eventLabel } from "@/lib/scoring";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";

export const metadata = { title: "Live | Liberia County Meet" };
const icon: Record<string, string> = { kickoff: "▶", goal: "⚽", yellow_card: "🟨", red_card: "🟥", substitution: "⇄", full_time: "■" };

export default async function LivePage() {
  const fixtures = await getFixtures();
  const live = fixtures.filter((f) => f.status === "live");
  const events = await Promise.all(live.map((f) => getMatchEvents(f.dbId!)));
  const finals = fixtures.filter((f) => f.status === "final" && f.homeScore !== undefined).reverse().slice(0, 6);
  const next = fixtures.filter((f) => f.status === "scheduled").slice(0, 3);
  return <section className="page-wrap"><div className="eyebrow">LIVE MATCH CENTRE</div><h1 className="page-title">Follow every <em>moment.</em></h1><p className="intro-copy">Scores update automatically every few seconds while this page is open.</p>
    <AutoRefresh seconds={10} />
    {live.length ? <div className="lv-grid">{live.map((f, i) => <Link href={`/fixtures/${f.id}`} className="lv-card" key={f.id}>
      <div className="lv-top"><span className="h-status h-status-live">● Live</span><span>{f.sport} · Group {f.group}</span></div>
      <div className="lv-score"><div><CountyMark name={f.home} /><b>{f.home}</b></div><strong>{f.homeScore}<i>–</i>{f.awayScore}</strong><div><CountyMark name={f.away} /><b>{f.away}</b></div></div>
      <ol className="lv-events">{events[i].filter((e) => e.type !== "kickoff").slice(-4).reverse().map((e) => <li key={e.id}><time>{e.minute}′</time><span>{icon[e.type]}</span>{eventLabel[e.type]}{e.team && ` · ${e.team}`}{e.player && <em className="lv-player"> — {e.player}</em>}</li>)}</ol>
      <div className="lv-foot">{f.venue}, {f.city}</div>
    </Link>)}</div>
      : <div className="empty-state"><b>No matches are live right now.</b><p>When an official starts a match, the live score appears here automatically.</p></div>}
    {finals.length > 0 && <><div className="section-heading"><h2 className="section-title">Latest results</h2></div><div className="fixture-grid">{finals.map((f) => <FixtureCard key={f.id} fixture={f} />)}</div></>}
    {next.length > 0 && <><div className="section-heading"><h2 className="section-title">Coming up</h2><Link className="plain-link" href="/fixtures">Full schedule →</Link></div><div className="fixture-grid">{next.map((f) => <FixtureCard key={f.id} fixture={f} />)}</div></>}
  <AdBanner ad={ads.live} className="ad-inline" /></section>;
}
