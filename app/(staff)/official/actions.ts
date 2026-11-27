"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { approvedPlayers, canScore, EVENT_TYPES, loadConsoleState, type ConsoleState } from "@/lib/scoring";

export type ActionResult = { ok: true; state: ConsoleState } | { ok: false; error: string };

const id = z.string().uuid();
const clientId = z.string().min(8).max(64);
const minute = z.string().regex(/^\d{1,3}(\+\d{1,2})?$/, "Minute must look like 23 or 90+2.");

async function guard(fixtureId: string) {
  const me = await getCurrentUser();
  if (!me) throw new Error("Your session has expired. Sign in again.");
  if (!(await canScore(me, fixtureId))) throw new Error("You're not assigned to score this match.");
  return me;
}

async function finish(fixtureId: string): Promise<ActionResult> {
  revalidatePath("/", "layout");
  return { ok: true, state: (await loadConsoleState(fixtureId))! };
}

/**
 * Appends one event under a row lock on the fixture so sequence numbers never collide,
 * and replays of the same clientEventId (double taps, retries) are ignored.
 */
async function appendEvent(fixtureId: string, actorUserId: string, clientEventId: string, data: { eventType: string; teamId?: string | null; participantId?: string | null; matchClock?: string | null; correctionOfId?: string; correctionReason?: string }, apply?: (tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]) => Promise<void>) {
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Fixture" WHERE id = ${fixtureId}::uuid FOR UPDATE`;
    if (await tx.matchEvent.findUnique({ where: { fixtureId_clientEventId: { fixtureId, clientEventId } } })) return;
    const last = await tx.matchEvent.findFirst({ where: { fixtureId }, orderBy: { sequence: "desc" }, select: { sequence: true } });
    await tx.matchEvent.create({ data: { fixtureId, clientEventId, actorUserId, sequence: (last?.sequence ?? 0) + 1, ...data } });
    if (apply) await apply(tx);
  });
}

export async function startMatch(fixtureId: string, clientEventId: string): Promise<ActionResult> {
  try {
    const me = await guard(id.parse(fixtureId));
    const f = await prisma.fixture.findUniqueOrThrow({ where: { id: fixtureId } });
    if (!["scheduled", "ready"].includes(f.status)) return { ok: false, error: `This match is ${f.status.replace("_", " ")}; it can't be started.` };
    await appendEvent(fixtureId, me.id, clientId.parse(clientEventId), { eventType: "kickoff", matchClock: "0" }, async (tx) => {
      await tx.fixture.update({ where: { id: fixtureId }, data: { status: "live", homeScore: 0, awayScore: 0, version: { increment: 1 } } });
    });
    await prisma.auditEvent.create({ data: { actorId: me.id, action: "match.start", objectType: "Fixture", objectId: fixtureId } });
    return finish(fixtureId);
  } catch (e) { return { ok: false, error: (e as Error).message }; }
}

export async function recordEvent(fixtureId: string, clientEventId: string, type: string, side: "home" | "away", clock: string, participantId?: string | null): Promise<ActionResult> {
  try {
    const me = await guard(id.parse(fixtureId));
    const eventType = z.enum(EVENT_TYPES).parse(type);
    const f = await prisma.fixture.findUniqueOrThrow({ where: { id: fixtureId } });
    if (f.status !== "live") return { ok: false, error: "Start the match before recording events." };
    const teamId = side === "home" ? f.homeTeamId : f.awayTeamId;
    if (participantId && !(await approvedPlayers(teamId)).some((p) => p.id === participantId)) return { ok: false, error: "That player isn't on this team's approved roster." };
    await appendEvent(fixtureId, me.id, clientId.parse(clientEventId), { eventType, teamId, participantId: participantId || null, matchClock: minute.parse(clock) }, eventType === "goal" ? async (tx) => {
      await tx.fixture.update({ where: { id: fixtureId }, data: side === "home" ? { homeScore: { increment: 1 } } : { awayScore: { increment: 1 } } });
    } : undefined);
    return finish(fixtureId);
  } catch (e) { return { ok: false, error: e instanceof z.ZodError ? e.issues[0].message : (e as Error).message }; }
}

export async function correctEvent(fixtureId: string, clientEventId: string, eventId: string, reason: string): Promise<ActionResult> {
  try {
    const me = await guard(id.parse(fixtureId));
    const why = z.string().trim().min(5, "Give a reason of at least 5 characters.").parse(reason);
    const [f, original] = await Promise.all([prisma.fixture.findUniqueOrThrow({ where: { id: fixtureId } }), prisma.matchEvent.findUnique({ where: { id: id.parse(eventId) } })]);
    if (!original || original.fixtureId !== fixtureId) return { ok: false, error: "Event not found." };
    if (!["live", "completed"].includes(f.status)) return { ok: false, error: "Events can only be corrected before the result is submitted." };
    if (["kickoff", "correction", "full_time"].includes(original.eventType)) return { ok: false, error: "That entry can't be corrected." };
    if (await prisma.matchEvent.findFirst({ where: { correctionOfId: original.id } })) return { ok: false, error: "That event was already corrected." };
    await appendEvent(fixtureId, me.id, clientId.parse(clientEventId), { eventType: "correction", teamId: original.teamId, participantId: original.participantId, matchClock: original.matchClock, correctionOfId: original.id, correctionReason: why }, original.eventType === "goal" ? async (tx) => {
      const home = original.teamId === f.homeTeamId;
      await tx.fixture.update({ where: { id: fixtureId }, data: home ? { homeScore: { decrement: 1 } } : { awayScore: { decrement: 1 } } });
    } : undefined);
    await prisma.auditEvent.create({ data: { actorId: me.id, action: "match.event_correct", objectType: "MatchEvent", objectId: original.id, reason: why } });
    return finish(fixtureId);
  } catch (e) { return { ok: false, error: e instanceof z.ZodError ? e.issues[0].message : (e as Error).message }; }
}

export async function endMatch(fixtureId: string, clientEventId: string, clock: string): Promise<ActionResult> {
  try {
    const me = await guard(id.parse(fixtureId));
    const f = await prisma.fixture.findUniqueOrThrow({ where: { id: fixtureId } });
    if (f.status !== "live") return { ok: false, error: "Only a live match can be ended." };
    await appendEvent(fixtureId, me.id, clientId.parse(clientEventId), { eventType: "full_time", matchClock: minute.parse(clock) }, async (tx) => {
      await tx.fixture.update({ where: { id: fixtureId }, data: { status: "completed", version: { increment: 1 } } });
    });
    return finish(fixtureId);
  } catch (e) { return { ok: false, error: e instanceof z.ZodError ? e.issues[0].message : (e as Error).message }; }
}

export async function submitResult(fixtureId: string): Promise<ActionResult> {
  try {
    const me = await guard(id.parse(fixtureId));
    const f = await prisma.fixture.findUniqueOrThrow({ where: { id: fixtureId } });
    if (f.status !== "completed") return { ok: false, error: "End the match before submitting the result." };
    await prisma.$transaction([
      prisma.result.upsert({ where: { fixtureId }, create: { fixtureId, homeScore: f.homeScore, awayScore: f.awayScore, submittedBy: me.id }, update: { homeScore: f.homeScore, awayScore: f.awayScore, submittedBy: me.id, status: "submitted", submittedAt: new Date(), reviewedAt: null, reviewedBy: null, reviewNote: null } }),
      prisma.fixture.update({ where: { id: fixtureId }, data: { status: "result_submitted" } }),
      prisma.auditEvent.create({ data: { actorId: me.id, action: "result.submit", objectType: "Fixture", objectId: fixtureId, after: { homeScore: f.homeScore, awayScore: f.awayScore } } }),
    ]);
    return finish(fixtureId);
  } catch (e) { return { ok: false, error: (e as Error).message }; }
}
