import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { Kit } from "@/components/site/kit";
import { Empty, MatchRow, PageHead, SectionHead } from "@/components/site/ui";
import { EventIcon } from "@/components/site/event-icon";
import { getFixtures, getMatchEvents } from "@/lib/data";
import { eventLabel } from "@/lib/scoring";

export const metadata = { title: "Live | National County Sports Meet" };

export default async function LivePage() {
  const fixtures = await getFixtures();
  const live = fixtures.filter((f) => f.status === "live");
  const events = await Promise.all(live.map((f) => getMatchEvents(f.dbId!)));
  const finals = fixtures.filter((f) => f.status === "final" && f.homeScore !== undefined).reverse().slice(0, 6);
  const next = fixtures.filter((f) => f.status === "scheduled").slice(0, 4);
  return <>
    <PageHead title="Live" lead="Scores refresh on their own every 10 seconds while this page is open." />
    <AutoRefresh seconds={10} />
    <div className="wrap pg">
      {live.length ? <div className="live-grid">{live.map((f, i) => <Link href={`/fixtures/${f.id}`} className="lc" key={f.id}>
        <span className="lc-top"><span className="tag tag-live">Live</span><span>{f.sport}, Group {f.group}</span></span>
        <span className="lc-score">
          <span className="lc-side"><Kit county={f.home} size={56} /><b>{f.home}</b></span>
          <strong>{f.homeScore}<i>–</i>{f.awayScore}</strong>
          <span className="lc-side"><Kit county={f.away} size={56} /><b>{f.away}</b></span>
        </span>
        {events[i].length > 0 && <ol className="tl tl-short">{events[i].filter((e) => e.type !== "kickoff").slice(-3).reverse().map((e) => <li key={e.id}><time>{e.minute}′</time><EventIcon type={e.type} /><span>{eventLabel[e.type]}{e.team && `, ${e.team}`}{e.player && <em> {e.player}</em>}</span></li>)}</ol>}
        <span className="lc-foot">{f.venue}, {f.city}</span>
      </Link>)}</div>
        : <Empty title="No matches are live right now"><p>When an official starts a match, its score appears here without reloading.</p>{next[0] && <Link className="btn btn-line-dark" href={`/fixtures/${next[0].id}`}>Next up: {next[0].home} v {next[0].away}</Link>}</Empty>}
      {finals.length > 0 && <section className="blk"><SectionHead title="Latest results" link={["All results", "/results"]} /><div className="ml-rows">{finals.map((f) => <MatchRow key={f.id} f={f} />)}</div></section>}
      {next.length > 0 && <section className="blk"><SectionHead title="Coming up" link={["Full schedule", "/fixtures"]} /><div className="ml-rows">{next.map((f) => <MatchRow key={f.id} f={f} />)}</div></section>}
    </div>
  </>;
}
