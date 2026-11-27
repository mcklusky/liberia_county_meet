import Link from "next/link";
import { season, type Fixture } from "@/lib/site-data";
import type { PublicEvent } from "@/lib/data";
import { Kit, slugOf } from "@/components/site/kit";
import { Empty, StatusTag, fmtDay } from "@/components/site/ui";
import { EventIcon } from "@/components/site/event-icon";

const label: Record<string, string> = { kickoff: "Kick-off", goal: "Goal", yellow_card: "Yellow card", red_card: "Red card", substitution: "Substitution", full_time: "Full time" };

export function MatchDetails({ fixture: f, events = [] }: { fixture: Fixture; events?: PublicEvent[] }) {
  const scored = f.homeScore !== undefined && f.awayScore !== undefined && f.status !== "scheduled";
  const off = f.status === "postponed" || f.status === "cancelled" || f.status === "abandoned";
  return <>
    <header className={`mc is-${f.status}`}>
      <div className="wrap">
        <p className="mc-top"><Link href="/fixtures">Matches</Link><span>{f.sport}, Group {f.group}</span><StatusTag status={f.status} /></p>
        <div className="mc-board">
          <Link className="mc-side" href={`/counties/${slugOf(f.home)}`}><Kit county={f.home} size={120} /><h1>{f.home}</h1></Link>
          <div className="mc-mid">{scored ? <strong>{f.homeScore}<i>–</i>{f.awayScore}</strong> : <><strong className="mc-time">{f.time}</strong><span>{fmtDay(f.date, "long")}</span></>}</div>
          <Link className="mc-side" href={`/counties/${slugOf(f.away)}`}><Kit county={f.away} size={120} /><h1>{f.away}</h1></Link>
        </div>
        <p className="mc-venue">{f.venue}, {f.city}</p>
      </div>
    </header>
    <div className="wrap pg">
      {off && <p className="alert"><b>Schedule change.</b> The organisers have {f.status} this match. A new date will be published here.</p>}
      <div className="mc-grid">
        <section className="panel">
          <h2>Match details</h2>
          <dl className="facts"><dt>Competition</dt><dd>{season.name}</dd><dt>Sport</dt><dd>{f.sport}</dd><dt>Group</dt><dd>Group {f.group}</dd><dt>Date</dt><dd>{fmtDay(f.date, "long")}</dd><dt>Start</dt><dd>{f.time}</dd><dt>Venue</dt><dd>{f.venue}, {f.city}</dd></dl>
        </section>
        {events.length ? <section className="panel"><h2>Timeline</h2><ol className="tl">{[...events].reverse().map((e) => <li key={e.id}><time>{e.minute ? `${e.minute}′` : ""}</time><EventIcon type={e.type} /><span>{label[e.type] ?? e.type}{e.team && `, ${e.team}`}{e.player && <em> {e.player}</em>}</span></li>)}</ol></section>
          : <Empty title="The timeline starts at kick-off"><p>Goals, cards and substitutions appear here as the official records them.</p></Empty>}
      </div>
      <p className="note">{season.notice}</p>
    </div>
  </>;
}
