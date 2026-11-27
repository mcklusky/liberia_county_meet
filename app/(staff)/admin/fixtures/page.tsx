import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { FixtureRow, NewFixtureForm, type AdminFixture } from "./fixture-forms";

export const metadata = { title: "Stages & fixtures | Admin" };
const EDITABLE = ["scheduled", "ready", "postponed", "cancelled", "abandoned"];

export default async function FixtureAdminPage() {
  await connection();
  const me = await getCurrentUser();
  const canManage = !!me?.roles.some((r) => ["platform_super_admin", "competition_director", "competition_admin"].includes(r));
  const [rows, sports, counties, venues, officials] = await Promise.all([
    prisma.fixture.findMany({ orderBy: { scheduledAt: "asc" }, include: { assignments: { where: { duty: "referee" } }, sport: true, group: true, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } } } }),
    prisma.sport.findMany({ orderBy: { name: "asc" } }),
    prisma.county.findMany({ orderBy: { name: "asc" } }),
    prisma.venue.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ where: { isActive: true, roles: { some: { role: "match_official" } } }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  const fixtures: AdminFixture[] = rows.map((f) => ({
    id: f.id, slug: f.slug ?? f.id, sport: f.sport.name, group: f.group?.code ?? "", home: f.homeTeam.county.name, away: f.awayTeam.county.name,
    date: f.scheduledAt.toISOString().slice(0, 10), time: f.timeConfirmed ? f.scheduledAt.toISOString().slice(11, 16) : "",
    venueId: f.venueId, status: f.status, editable: canManage && EDITABLE.includes(f.status), publicStatus: f.status,
    officialId: f.assignments[0]?.userId ?? "", canAssign: canManage && !["approved", "cancelled"].includes(f.status),
  }));
  const venueOpts = venues.map((v) => ({ id: v.id, name: `${v.name} · ${v.city}` }));

  return <div className="admin-main">
    <div className="admin-topline"><div><div className="eyebrow">SCHEDULING</div><h1>Stages & fixtures</h1><p className="intro-copy">Changes publish to the public site straight away and are recorded in the audit log.</p></div></div>
    <div className="admin-stats">
      <div className="admin-stat"><small>Fixtures</small><b>{fixtures.length}</b></div>
      <div className="admin-stat"><small>Time TBA</small><b>{fixtures.filter((f) => !f.time).length}</b></div>
      <div className="admin-stat"><small>Postponed / cancelled</small><b>{fixtures.filter((f) => ["postponed", "cancelled", "abandoned"].includes(f.status)).length}</b></div>
      <div className="admin-stat"><small>Venues</small><b>{venues.length}</b></div>
    </div>
    {canManage && <NewFixtureForm sports={sports.map((s) => ({ id: s.id, name: s.name }))} counties={counties.map((c) => ({ id: c.id, name: c.name, group: c.groupCode ?? "" }))} venues={venueOpts} />}
    <section className="admin-panel fx-list"><h2>All fixtures</h2>{fixtures.map((f) => <FixtureRow key={f.id} f={f} venues={venueOpts} officials={officials.map((o) => ({ id: o.id, name: o.name ?? o.email }))} />)}</section>
  </div>;
}
