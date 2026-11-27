import "server-only";
import { prisma } from "@/lib/db";

export const ROSTER_ADMINS = ["platform_super_admin", "competition_director", "competition_admin"];
export const MAX_PLAYERS = 30;
export const positions: Record<string, string[]> = {
  football: ["Goalkeeper", "Defender", "Midfielder", "Forward", "Coach", "Staff"],
  basketball: ["Guard", "Forward", "Center", "Coach", "Staff"],
  kickball: ["Pitcher", "Catcher", "Fielder", "Kicker", "Coach", "Staff"],
};

export const normName = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();

type U = { roles: string[]; assignments: { role: string; countyId: string | null }[] };

/** County ids this person may submit rosters for. null = every county (admins). */
export function managedCountyIds(user: U): string[] | null {
  if (user.roles.some((r) => ROSTER_ADMINS.includes(r))) return null;
  return user.assignments.filter((a) => (a.role === "county_admin" || a.role === "team_manager") && a.countyId).map((a) => a.countyId!);
}

export function canManageCounty(user: U, countyId: string) {
  const ids = managedCountyIds(user);
  return ids === null || ids.includes(countyId);
}

export async function rosterEntries(teamId: string, version: number) {
  const rows = await prisma.rosterEntry.findMany({ where: { teamId, version }, include: { participant: true } });
  // Jersey numbers are stored as text, so sort numerically (1, 5, 9, 10 — not 1, 10, 5, 9).
  return rows.sort((a, b) => Number(a.jerseyNumber) - Number(b.jerseyNumber));
}

/** Players whose names also appear on another county's submitted/approved roster in the same sport. */
export async function findDuplicates(teamId: string, sportId: string, names: string[]) {
  const wanted = new Set(names.map(normName).filter(Boolean));
  if (!wanted.size) return [];
  const others = await prisma.team.findMany({
    where: { id: { not: teamId }, sportId, rosterStatus: { in: ["submitted", "approved"] } },
    include: { county: true, roster: { include: { participant: true } } },
  });
  const hits: { name: string; county: string; jersey: string | null }[] = [];
  for (const t of others) {
    const v = t.rosterStatus === "approved" ? t.approvedRosterVersion : t.rosterVersion;
    for (const e of t.roster) if (e.version === v && wanted.has(normName(e.participant.publicName))) hits.push({ name: e.participant.publicName, county: t.county.name, jersey: e.jerseyNumber });
  }
  return hits;
}
