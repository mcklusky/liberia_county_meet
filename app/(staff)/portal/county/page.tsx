import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { requireArea } from "@/lib/session";
import { managedCountyIds, MAX_PLAYERS, positions, rosterEntries } from "@/lib/rosters";
import { TeamEntryForm } from "@/components/team-entry-form";

export const metadata = { title: "County portal | Liberia County Meet" };

export default async function CountyPortalPage({ searchParams }: { searchParams: Promise<{ county?: string; sport?: string }> }) {
  await connection();
  const me = await requireArea("/portal");
  const ids = managedCountyIds(me);
  const counties = await prisma.county.findMany({ where: ids === null ? {} : { id: { in: ids } }, orderBy: { name: "asc" } });
  const sports = await prisma.sport.findMany({ orderBy: { name: "asc" } });
  const q = await searchParams;
  const county = counties.find((c) => c.slug === q.county) ?? counties[0];
  const sport = sports.find((s) => s.slug === q.sport) ?? sports.find((s) => s.slug === "football") ?? sports[0];

  if (!county) return <section className="page-wrap"><div className="eyebrow">COUNTY PORTAL</div><h1 className="page-title">No county <em>assigned.</em></h1><p className="intro-copy">Your account isn&apos;t linked to a county yet. Ask a competition admin to assign one.</p></section>;

  const teams = await prisma.team.findMany({ where: { countyId: county.id }, include: { sport: true } });
  const team = teams.find((t) => t.sportId === sport.id);
  const entries = team ? await rosterEntries(team.id, team.rosterVersion) : [];
  const href = (c: string, s: string) => `/portal/county?county=${c}&sport=${s}`;

  return <section className="page-wrap"><div className="eyebrow">COUNTY PORTAL · 2026 / 27</div><h1 className="page-title">Bring your county<br /><em>to the meet.</em></h1><p className="intro-copy">Enter each squad and send it for approval. Approved players can be named when officials record goals and cards.</p>
    {counties.length > 1 && <label className="ro-county">County <span className="ro-county-list">{counties.map((c) => <Link key={c.id} href={href(c.slug, sport.slug)} className={c.id === county.id ? "active" : ""}>{c.name}</Link>)}</span></label>}
    <div className="tab-row" role="tablist">{sports.map((s) => { const t = teams.find((x) => x.sportId === s.id); return <Link key={s.id} href={href(county.slug, s.slug)} className="tab-button" aria-current={s.id === sport.id ? "page" : undefined}>{s.name}{t && t.rosterStatus !== "draft" ? ` · ${t.rosterStatus === "approved" ? "✓" : t.rosterStatus === "submitted" ? "⏳" : "!"}` : ""}</Link>; })}</div>
    <div className="panel">{team
      ? <TeamEntryForm key={`${team.id}-${team.rosterVersion}-${team.rosterStatus}`} teamId={team.id} county={county.name} sport={sport.name} status={team.rosterStatus} version={team.rosterVersion} approvedVersion={team.approvedRosterVersion}
          managerName={team.managerName ?? ""} reviewNote={team.rosterReviewNote} positions={positions[sport.slug] ?? []} maxPlayers={MAX_PLAYERS}
          initial={entries.map((e) => ({ name: e.participant.publicName, jersey: e.jerseyNumber ?? "", position: e.position ?? "" }))} />
      : <p className="muted-note">{county.name} has no {sport.name.toLowerCase()} team entered in this competition.</p>}</div>
    <p className="notice">Eligibility rules and required documents are set by the organisers. Player dates of birth and ID checks will be added once the rules are confirmed.</p>
  </section>;
}
