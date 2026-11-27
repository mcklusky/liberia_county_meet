import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { requireArea } from "@/lib/session";
import { SCORE_ADMINS } from "@/lib/scoring";
import { CountyMark } from "@/components/fixture-card";
import { formatTime } from "@/lib/data";

export const metadata = { title: "My matches | Match officials" };

export default async function OfficialPage() {
  await connection();
  const me = await requireArea("/official");
  const isAdmin = me.roles.some((r) => SCORE_ADMINS.includes(r));
  const rows = await prisma.fixture.findMany({
    where: { ...(isAdmin ? {} : { assignments: { some: { userId: me.id } } }), status: { notIn: ["approved", "cancelled"] } },
    orderBy: { scheduledAt: "asc" },
    include: { sport: true, group: true, venue: true, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } }, assignments: { include: { user: true } } },
  });
  return <section className="page-wrap"><div className="eyebrow">MATCH OFFICIAL WORKSPACE</div><h1 className="page-title">My <em>matches.</em></h1><p className="intro-copy">{isAdmin ? "As an admin you can score any match. Officials only see the matches they're assigned to." : "Matches you're assigned to score. Open one on match day to start the clock."}</p>
    {rows.length ? <div className="fixture-grid">{rows.map((f) => <Link className={`h-match is-${f.status === "live" ? "live" : "scheduled"}`} href={`/official/${f.id}`} key={f.id}>
      <div className="h-match-top"><span className="h-tag">{f.sport.name}</span>{f.status === "live" ? <span className="h-status h-status-live">● Live</span> : <span>{f.status.replace("_", " ")}</span>}</div>
      <div className="h-match-teams"><div><CountyMark name={f.homeTeam.county.name} /><b>{f.homeTeam.county.name}</b></div>{f.status === "scheduled" ? <span className="h-vs">vs</span> : <span className="h-score">{f.homeScore}<i>–</i>{f.awayScore}</span>}<div><CountyMark name={f.awayTeam.county.name} /><b>{f.awayTeam.county.name}</b></div></div>
      <div className="h-match-foot"><span>{f.scheduledAt.toISOString().slice(0, 10)} · {formatTime(f.scheduledAt, f.timeConfirmed)}</span><span>{f.assignments.length ? f.assignments.map((a) => a.user.name ?? a.user.email).join(", ") : "No official assigned"}</span></div>
    </Link>)}</div> : <div className="empty-state"><b>No matches assigned to you yet.</b><p>A competition admin assigns officials from Stages &amp; fixtures.</p></div>}
  </section>;
}
