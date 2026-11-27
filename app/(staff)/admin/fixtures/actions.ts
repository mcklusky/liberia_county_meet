"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const MANAGERS = ["platform_super_admin", "competition_director", "competition_admin"];
export type FixtureState = { error?: string; ok?: string } | undefined;

async function requireManager() {
  const me = await getCurrentUser();
  if (!me || !me.roles.some((r) => MANAGERS.includes(r))) throw new Error("You don't have permission to manage fixtures.");
  return me;
}

// Monrovia = GMT, so the local date/time typed in the form is stored as UTC directly.
function toScheduled(date: string, time: string) {
  return time ? { scheduledAt: new Date(`${date}T${time}:00Z`), timeConfirmed: true } : { scheduledAt: new Date(`${date}T00:00:00Z`), timeConfirmed: false };
}

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
const time = z.string().regex(/^(\d{2}:\d{2})?$/, "Enter a valid time or leave it blank for TBA.");

const updateSchema = z.object({
  id: z.string().uuid(), date, time,
  venueId: z.string().uuid("Choose a venue."),
  status: z.enum(["scheduled", "postponed", "cancelled", "abandoned"]),
  reason: z.string().trim().min(5, "Give a reason (at least 5 characters) — it's recorded in the audit log."),
});

export async function updateFixture(_prev: FixtureState, formData: FormData): Promise<FixtureState> {
  let me;
  try { me = await requireManager(); } catch (e) { return { error: (e as Error).message }; }
  const parsed = updateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { id, venueId, status, reason } = parsed.data;
  const before = await prisma.fixture.findUnique({ where: { id } });
  if (!before) return { error: "Fixture not found." };
  if (!["scheduled", "ready", "postponed", "cancelled", "abandoned"].includes(before.status)) return { error: "This match has already started or finished; its schedule can't be edited here." };

  const after = await prisma.fixture.update({ where: { id }, data: { ...toScheduled(parsed.data.date, parsed.data.time), venueId, status, version: { increment: 1 } } });
  await prisma.auditEvent.create({ data: {
    actorId: me.id, action: "fixture.update", objectType: "Fixture", objectId: id, reason,
    before: { scheduledAt: before.scheduledAt.toISOString(), timeConfirmed: before.timeConfirmed, venueId: before.venueId, status: before.status },
    after: { scheduledAt: after.scheduledAt.toISOString(), timeConfirmed: after.timeConfirmed, venueId: after.venueId, status: after.status },
  } });
  revalidatePath("/", "layout");
  return { ok: "Saved and published." };
}

const createSchema = z.object({
  sportId: z.string().uuid("Choose a sport."), groupCode: z.enum(["A", "B", "C", "D"]),
  homeCountyId: z.string().uuid("Choose the home county."), awayCountyId: z.string().uuid("Choose the away county."),
  date, time, venueId: z.string().uuid("Choose a venue."),
});

export async function createFixture(_prev: FixtureState, formData: FormData): Promise<FixtureState> {
  let me;
  try { me = await requireManager(); } catch (e) { return { error: (e as Error).message }; }
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (d.homeCountyId === d.awayCountyId) return { error: "A county can't play itself." };

  const competition = await prisma.competition.findFirst({ orderBy: { createdAt: "desc" }, include: { stages: { include: { groups: true }, orderBy: { sortOrder: "asc" } } } });
  const stage = competition?.stages[0];
  const group = stage?.groups.find((g) => g.code === d.groupCode);
  if (!competition || !stage || !group) return { error: "No competition or group stage is set up yet." };

  const [sport, home, away] = await Promise.all([
    prisma.sport.findUnique({ where: { id: d.sportId } }),
    prisma.team.findFirst({ where: { competitionId: competition.id, countyId: d.homeCountyId, sportId: d.sportId }, include: { county: true } }),
    prisma.team.findFirst({ where: { competitionId: competition.id, countyId: d.awayCountyId, sportId: d.sportId }, include: { county: true } }),
  ]);
  if (!sport || !home || !away) return { error: "Both counties need a team entered in this sport." };

  let slug = `${sport.slug}-${home.county.slug}-${away.county.slug}`;
  if (await prisma.fixture.findUnique({ where: { slug } })) slug = `${slug}-${d.date}`;
  if (await prisma.fixture.findUnique({ where: { slug } })) return { error: "These two counties already play this sport on that date." };

  const f = await prisma.fixture.create({ data: { slug, competitionId: competition.id, sportId: sport.id, stageId: stage.id, groupId: group.id, venueId: d.venueId, homeTeamId: home.id, awayTeamId: away.id, ...toScheduled(d.date, d.time) } });
  await prisma.auditEvent.create({ data: { actorId: me.id, action: "fixture.create", objectType: "Fixture", objectId: f.id, after: { slug, ...d } } });
  revalidatePath("/", "layout");
  return { ok: `Fixture added: ${home.county.name} vs ${away.county.name}.` };
}

const assignSchema = z.object({ fixtureId: z.string().uuid(), userId: z.string().uuid().or(z.literal("")) });

/** Replaces the referee assignment for a fixture (empty userId = unassign). */
export async function assignOfficial(_prev: FixtureState, formData: FormData): Promise<FixtureState> {
  let me;
  try { me = await requireManager(); } catch (e) { return { error: (e as Error).message }; }
  const parsed = assignSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose an official." };
  const { fixtureId, userId } = parsed.data;
  if (userId) {
    const official = await prisma.user.findFirst({ where: { id: userId, isActive: true, roles: { some: { role: "match_official" } } } });
    if (!official) return { error: "That person isn't an active match official." };
  }
  await prisma.$transaction([
    prisma.matchAssignment.deleteMany({ where: { fixtureId, duty: "referee" } }),
    ...(userId ? [prisma.matchAssignment.create({ data: { fixtureId, userId, duty: "referee" } })] : []),
    prisma.auditEvent.create({ data: { actorId: me.id, action: userId ? "fixture.assign_official" : "fixture.unassign_official", objectType: "Fixture", objectId: fixtureId, after: { userId: userId || null } } }),
  ]);
  revalidatePath("/admin/fixtures");
  revalidatePath("/official");
  return { ok: userId ? "Official assigned." : "Assignment removed." };
}
