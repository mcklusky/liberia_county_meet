import "server-only";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { calculateFootballStandings, type StandingTeam } from "@/lib/standings";
import type { County, Fixture } from "@/lib/site-data";

const fixtureInclude = {
  sport: true, group: true, venue: true,
  homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } },
  result: true,
} as const;

type DbFixture = Prisma.FixtureGetPayload<{ include: typeof fixtureInclude }>;

const publicStatus = (s: DbFixture["status"]): Fixture["status"] => {
  if (s === "live" || s === "paused" || s === "intermission") return "live";
  if (s === "completed" || s === "result_submitted" || s === "approved" || s === "disputed") return "final";
  if (s === "postponed" || s === "cancelled" || s === "abandoned") return s;
  return "scheduled";
};

// Monrovia is GMT year-round, so UTC parts are local time.
export function formatTime(at: Date, confirmed: boolean) {
  if (!confirmed) return "TBA";
  const h = at.getUTCHours(), m = at.getUTCMinutes();
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

function toPublic(f: DbFixture): Fixture {
  const approved = f.result?.status === "approved";
  // Before approval, fans still see the score as recorded on the pitch.
  const onPitch = ["live", "paused", "intermission", "completed", "result_submitted", "disputed"].includes(f.status);
  return {
    id: f.slug ?? f.id, dbId: f.id,
    sport: f.sport.name as Fixture["sport"], group: f.group?.code ?? "",
    home: f.homeTeam.county.name, away: f.awayTeam.county.name,
    date: f.scheduledAt.toISOString().slice(0, 10), time: formatTime(f.scheduledAt, f.timeConfirmed),
    venue: f.venue.name, city: f.venue.city, status: publicStatus(f.status),
    homeScore: approved ? f.result!.homeScore : onPitch ? f.homeScore : undefined,
    awayScore: approved ? f.result!.awayScore : onPitch ? f.awayScore : undefined,
  };
}

export async function getFixtures(): Promise<Fixture[]> {
  await connection();
  const rows = await prisma.fixture.findMany({ include: fixtureInclude, orderBy: [{ scheduledAt: "asc" }, { timeConfirmed: "desc" }] });
  return rows.map(toPublic);
}

export async function getFixture(slugOrId: string): Promise<Fixture | null> {
  await connection();
  const isUuid = /^[0-9a-f-]{36}$/i.test(slugOrId);
  const row = await prisma.fixture.findFirst({ where: isUuid ? { OR: [{ id: slugOrId }, { slug: slugOrId }] } : { slug: slugOrId }, include: fixtureInclude });
  return row ? toPublic(row) : null;
}

export type PublicEvent = { id: string; minute: string | null; type: string; team: string | null; player: string | null };

/** Public timeline: corrected events and their corrections are hidden; fans see the net record. */
export async function getMatchEvents(dbId: string): Promise<PublicEvent[]> {
  await connection();
  const f = await prisma.fixture.findUnique({ where: { id: dbId }, include: { events: { orderBy: { sequence: "asc" } }, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } } } });
  if (!f) return [];
  const corrected = new Set(f.events.map((e) => e.correctionOfId).filter(Boolean));
  const people = await prisma.participant.findMany({ where: { id: { in: f.events.map((e) => e.participantId).filter((x): x is string => !!x) } } });
  return f.events.filter((e) => e.eventType !== "correction" && !corrected.has(e.id)).map((e) => ({
    id: e.id, minute: e.matchClock, type: e.eventType,
    team: e.teamId === f.homeTeamId ? f.homeTeam.county.name : e.teamId === f.awayTeamId ? f.awayTeam.county.name : null,
    player: people.find((x) => x.id === e.participantId)?.publicName ?? null,
  }));
}

/** Approved squads for a county, one per sport that has an approved roster. */
export async function getSquads(countySlug: string) {
  await connection();
  const teams = await prisma.team.findMany({ where: { county: { slug: countySlug }, approvedRosterVersion: { not: null } }, include: { sport: true, roster: { include: { participant: true } } }, orderBy: { sport: { name: "asc" } } });
  return teams.map((t) => ({
    sport: t.sport.name, manager: t.managerName,
    players: t.roster.filter((e) => e.version === t.approvedRosterVersion).sort((a, b) => Number(a.jerseyNumber) - Number(b.jerseyNumber)).map((e) => ({ jersey: e.jerseyNumber ?? "", name: e.participant.publicName, position: e.position ?? "" })),
  }));
}

export async function getCounties(): Promise<County[]> {
  await connection();
  const rows = await prisma.county.findMany({ orderBy: [{ groupCode: "asc" }, { name: "asc" }] });
  return rows.map((c) => ({ name: c.name, slug: c.slug, group: (c.groupCode ?? "A") as County["group"], flag: c.flagUrl ?? "" }));
}

export async function getCounty(slug: string) {
  return (await getCounties()).find((c) => c.slug === slug) ?? null;
}

/** Group tables for one sport, built only from approved results. */
export async function getStandings(sportSlug = "football"): Promise<Record<string, StandingTeam[]>> {
  await connection();
  const [counties, results] = await Promise.all([
    prisma.county.findMany(),
    prisma.result.findMany({ where: { status: "approved", fixture: { sport: { slug: sportSlug } } }, include: { fixture: { include: { homeTeam: true, awayTeam: true } } } }),
  ]);
  const approved = results.map((r) => ({ homeTeamId: r.fixture.homeTeam.countyId, awayTeamId: r.fixture.awayTeam.countyId, homeScore: r.homeScore, awayScore: r.awayScore }));
  const tables: Record<string, StandingTeam[]> = {};
  for (const g of ["A", "B", "C", "D"]) {
    const teams = counties.filter((c) => c.groupCode === g).map((c) => ({ teamId: c.id, name: c.name }));
    tables[g] = calculateFootballStandings(teams, approved);
  }
  return tables;
}
