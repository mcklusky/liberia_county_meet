import "server-only";
import { prisma } from "@/lib/db";

export const SCORE_ADMINS = ["platform_super_admin", "competition_director", "competition_admin"];
export const APPROVERS = ["platform_super_admin", "competition_director", "results_approver"];
export const EVENT_TYPES = ["goal", "yellow_card", "red_card", "substitution"] as const;
export type EventType = (typeof EVENT_TYPES)[number];
export const eventLabel: Record<string, string> = { kickoff: "Kick-off", goal: "Goal", yellow_card: "Yellow card", red_card: "Red card", substitution: "Substitution", full_time: "Full time", correction: "Correction" };

/** Admins can score any match; a match official only the fixtures they're assigned to. */
export async function canScore(user: { id: string; roles: string[] }, fixtureId: string) {
  if (user.roles.some((r) => SCORE_ADMINS.includes(r))) return true;
  if (!user.roles.includes("match_official")) return false;
  return !!(await prisma.matchAssignment.findFirst({ where: { fixtureId, userId: user.id } }));
}

export type ConsoleEvent = { id: string; sequence: number; type: string; side: "home" | "away" | null; minute: string | null; correctionOfId: string | null; reason: string | null; at: string; player: string | null };
export type RosterPlayer = { id: string; label: string };
export type ConsoleState = { status: string; homeScore: number; awayScore: number; kickoffAt: string | null; events: ConsoleEvent[]; resultStatus: string | null; reviewNote: string | null; homePlayers: RosterPlayer[]; awayPlayers: RosterPlayer[] };

/** Players on a team's approved roster, e.g. "#9 Musa Kamara". */
export async function approvedPlayers(teamId: string): Promise<RosterPlayer[]> {
  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team?.approvedRosterVersion) return [];
  const rows = await prisma.rosterEntry.findMany({ where: { teamId, version: team.approvedRosterVersion }, include: { participant: true } });
  return rows.sort((a, b) => Number(a.jerseyNumber) - Number(b.jerseyNumber)).map((e) => ({ id: e.participantId, label: `#${e.jerseyNumber} ${e.participant.publicName}` }));
}

export async function loadConsoleState(fixtureId: string): Promise<ConsoleState | null> {
  const f = await prisma.fixture.findUnique({ where: { id: fixtureId }, include: { events: { orderBy: { sequence: "asc" } }, result: true } });
  if (!f) return null;
  const kickoff = f.events.find((e) => e.eventType === "kickoff");
  const [homePlayers, awayPlayers] = await Promise.all([approvedPlayers(f.homeTeamId), approvedPlayers(f.awayTeamId)]);
  const names = new Map([...homePlayers, ...awayPlayers].map((p) => [p.id, p.label]));
  return {
    status: f.status, homeScore: f.homeScore, awayScore: f.awayScore, kickoffAt: kickoff?.occurredAt.toISOString() ?? null,
    resultStatus: f.result?.status ?? null, reviewNote: f.result?.reviewNote ?? null, homePlayers, awayPlayers,
    events: f.events.map((e) => ({
      id: e.id, sequence: e.sequence, type: e.eventType, minute: e.matchClock, player: e.participantId ? names.get(e.participantId) ?? null : null, correctionOfId: e.correctionOfId, reason: e.correctionReason, at: e.occurredAt.toISOString(),
      side: e.teamId === f.homeTeamId ? "home" : e.teamId === f.awayTeamId ? "away" : null,
    })),
  };
}
