import Link from "next/link";
import { getCounty, type Fixture } from "@/lib/site-data";

export function CountyMark({ name, size = "regular" }: { name: string; size?: "regular" | "small" }) {
  const county = getCounty(name.toLowerCase().replaceAll(" ", "")) ?? getCounty(name.toLowerCase().replace("grand cape mount", "grandcapemount"));
  const image = county?.flag ?? `/img/flags/${name.toLowerCase().replaceAll(" ", "")}.png`;
  return <span className={`county-mark ${size}`} role="img" aria-label={`${name} county flag`} style={{ backgroundImage: `url("${image}")` }} />;
}

export function FixtureCard({ fixture }: { fixture: Fixture }) {
  const date = new Date(`${fixture.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  const demoLabel = fixture.demoDraft ? "Local draft · not published" : fixture.demoOverride ? `${fixture.status} · local demo update` : null;
  const hasScore = fixture.homeScore !== undefined && fixture.awayScore !== undefined;
  const badge = { scheduled: null, live: "● Live", final: "Full time", postponed: "Postponed", cancelled: "Cancelled", abandoned: "Abandoned" }[fixture.status];
  return <Link className={`h-match is-${fixture.status}`} href={`/fixtures/${fixture.id}`}>
    <div className="h-match-top"><span className="h-tag">{fixture.sport}</span>{badge ? <span className={`h-status h-status-${fixture.status}`}>{badge}</span> : <span>Group {fixture.group}</span>}</div>
    <div className="h-match-teams">
      <div><CountyMark name={fixture.home} /><b>{fixture.home}</b></div>
      {hasScore ? <span className="h-score">{fixture.homeScore}<i>–</i>{fixture.awayScore}</span> : <span className="h-vs">vs</span>}
      <div><CountyMark name={fixture.away} /><b>{fixture.away}</b></div>
    </div>
    <div className="h-match-foot"><span>{date} · {fixture.time}</span><span>{fixture.city}</span></div>
    {demoLabel && <div className={`fixture-demo-label ${fixture.status}`}>{demoLabel}</div>}
  </Link>;
}
