import "./admin.css";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { requireArea } from "@/lib/session";
import { formatTime } from "@/lib/data";
import { AdminShell, type Alert, type PaletteItem } from "@/components/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  await requireArea("/admin");
  const [results, rosters, unassigned, tba, fixtures, counties] = await Promise.all([
    prisma.result.count({ where: { status: { in: ["submitted", "disputed"] } } }),
    prisma.team.count({ where: { rosterStatus: "submitted" } }),
    prisma.fixture.count({ where: { status: { in: ["scheduled", "ready"] }, assignments: { none: {} } } }),
    prisma.fixture.count({ where: { status: { in: ["scheduled", "ready"] }, timeConfirmed: false } }),
    prisma.fixture.findMany({ orderBy: { scheduledAt: "asc" }, include: { sport: true, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } } } }),
    prisma.county.findMany({ orderBy: { name: "asc" } }),
  ]);

  const items: PaletteItem[] = [
    ...fixtures.map((f): PaletteItem => ({ kind: "Fixture", label: `${f.homeTeam.county.name} vs ${f.awayTeam.county.name}`, hint: `${f.sport.name} · ${f.scheduledAt.toISOString().slice(0, 10)} ${formatTime(f.scheduledAt, f.timeConfirmed)}`, href: `/official/${f.id}` })),
    ...counties.map((c): PaletteItem => ({ kind: "County", label: c.name, hint: `Group ${c.groupCode} · public page`, href: `/counties/${c.slug}` })),
    { kind: "Action", label: "Add a fixture", hint: "Fixtures", href: "/admin/fixtures" },
    { kind: "Action", label: "Create staff account", hint: "Users & roles", href: "/admin/users" },
    { kind: "Action", label: "Change my password", hint: "Account", href: "/account" },
  ];
  const alerts: Alert[] = [
    { label: "Results waiting for approval", count: results, href: "/admin/results", tone: "bad" },
    { label: "Rosters waiting for review", count: rosters, href: "/admin/entries", tone: "info" },
    { label: "Matches without an official", count: unassigned, href: "/admin/fixtures", tone: "warn" },
    { label: "Kick-off times still TBA", count: tba, href: "/admin/fixtures", tone: "warn" },
  ];

  return <AdminShell badges={{ "/admin/results": results, "/admin/entries": rosters }} items={items} alerts={alerts}>{children}</AdminShell>;
}
