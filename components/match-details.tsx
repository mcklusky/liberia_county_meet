import { CountyMark } from "@/components/fixture-card";
import { season, type Fixture } from "@/lib/site-data";
import type { PublicEvent } from "@/lib/data";

const statusLabel: Record<Fixture["status"], string> = { scheduled: "UPCOMING", live: "● LIVE", final: "FULL TIME", postponed: "POSTPONED", cancelled: "CANCELLED", abandoned: "ABANDONED" };

const icon: Record<string, string> = { kickoff: "▶", goal: "⚽", yellow_card: "🟨", red_card: "🟥", substitution: "⇄", full_time: "■" };
const label: Record<string, string> = { kickoff: "Kick-off", goal: "Goal", yellow_card: "Yellow card", red_card: "Red card", substitution: "Substitution", full_time: "Full time" };

export function MatchDetails({ fixture, events = [] }: { fixture: Fixture; events?: PublicEvent[] }) {
  const date = new Date(`${fixture.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const hasScore = fixture.homeScore !== undefined && fixture.awayScore !== undefined;
  return <section className="page-wrap"><div className="eyebrow">GROUP {fixture.group} · {fixture.sport.toUpperCase()}</div><h1 className="page-title">Match <em>centre.</em></h1>
    <div className="match-centre"><div className="match-centre-meta"><span>{statusLabel[fixture.status]}</span><span>{date} · {fixture.time}</span></div>
      <div className="match-centre-teams"><div><CountyMark name={fixture.home} /><h2>{fixture.home}</h2></div><span>{hasScore ? `${fixture.homeScore} – ${fixture.awayScore}` : "VS"}</span><div><CountyMark name={fixture.away} /><h2>{fixture.away}</h2></div></div>
      <div className="match-centre-meta"><span className="venue-pill">{fixture.venue}</span><span>{fixture.city}</span></div></div>
    {(fixture.status === "postponed" || fixture.status === "cancelled" || fixture.status === "abandoned") && <p className="admin-notice public-schedule-notice"><b>Schedule update</b><span>This match has been {fixture.status} by the organisers. Check back for a new date.</span></p>}
    <div className="match-details-grid"><div className="panel"><div className="eyebrow">MATCH INFORMATION</div><dl><dt>Competition</dt><dd>{season.name}</dd><dt>Sport</dt><dd>{fixture.sport}</dd><dt>Group</dt><dd>Group {fixture.group}</dd><dt>Venue</dt><dd>{fixture.venue}, {fixture.city}</dd><dt>Kick-off</dt><dd>{fixture.time}</dd></dl></div>{events.length ? <div className="panel"><div className="eyebrow">MATCH TIMELINE</div><ol className="lv-events lv-events-full">{[...events].reverse().map((e) => <li key={e.id}><time>{e.minute}′</time><span>{icon[e.type]}</span>{label[e.type] ?? e.type}{e.team && ` · ${e.team}`}{e.player && <em className="lv-player"> — {e.player}</em>}</li>)}</ol></div> : <div className="empty-state"><b>Match updates will appear here.</b><p>Goals, cards and substitutions show up live once the match starts.</p></div>}</div><p className="notice">{season.notice}</p></section>;
}
