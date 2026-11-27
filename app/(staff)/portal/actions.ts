"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { canManageCounty, findDuplicates, MAX_PLAYERS, normName, ROSTER_ADMINS } from "@/lib/rosters";

export type RosterResult = { ok: true; message: string; duplicates: { name: string; county: string; jersey: string | null }[] } | { ok: false; error: string };

const playerSchema = z.object({
  name: z.string().trim().min(2, "Every player needs a full name.").max(80),
  jersey: z.string().trim().regex(/^([1-9]|[1-9]\d)$/, "Jersey numbers must be 1–99."),
  position: z.string().trim().max(30),
});
const saveSchema = z.object({
  teamId: z.string().uuid(),
  managerName: z.string().trim().min(2, "Enter the team manager's name.").max(80),
  players: z.array(playerSchema).min(1, "Add at least one player.").max(MAX_PLAYERS, `A roster can have at most ${MAX_PLAYERS} people.`),
  intent: z.enum(["draft", "submit"]),
  changeReason: z.string().trim().max(500).optional(),
});

export async function saveRoster(input: z.input<typeof saveSchema>): Promise<RosterResult> {
  const me = await getCurrentUser();
  if (!me) return { ok: false, error: "Your session has expired. Sign in again." };
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { teamId, managerName, players, intent, changeReason } = parsed.data;

  const team = await prisma.team.findUnique({ where: { id: teamId }, include: { county: true } });
  if (!team) return { ok: false, error: "Team not found." };
  if (!canManageCounty(me, team.countyId)) return { ok: false, error: `You can only manage ${team.county.name}'s rosters if you're assigned to that county.` };
  if (team.rosterStatus === "submitted") return { ok: false, error: "This roster is waiting for review. You can edit it again once it's reviewed." };

  const jerseys = players.map((p) => p.jersey);
  if (new Set(jerseys).size !== jerseys.length) return { ok: false, error: "Two players have the same jersey number." };
  const names = players.map((p) => normName(p.name));
  if (new Set(names).size !== names.length) return { ok: false, error: "The same player is listed twice." };
  const isChange = team.approvedRosterVersion != null;
  if (intent === "submit" && isChange && (!changeReason || changeReason.length < 5)) return { ok: false, error: "Explain what changed since the approved roster (at least 5 characters)." };

  // Editing an approved roster starts a new version; the approved one stays public until the change is approved.
  const version = team.rosterStatus === "approved" ? team.rosterVersion + 1 : team.rosterVersion;

  await prisma.$transaction(async (tx) => {
    const previous = await tx.rosterEntry.findMany({ where: { teamId }, include: { participant: true } });
    const known = new Map(previous.map((e) => [normName(e.participant.publicName), e.participantId]));
    await tx.rosterEntry.deleteMany({ where: { teamId, version } });
    for (const p of players) {
      const participantId = known.get(normName(p.name)) ?? (await tx.participant.create({ data: { publicName: p.name } })).id;
      await tx.rosterEntry.create({ data: { teamId, participantId, version, jerseyNumber: p.jersey, position: p.position || null, status: intent === "submit" ? "submitted" : "draft" } });
    }
    await tx.team.update({ where: { id: teamId }, data: {
      rosterVersion: version, rosterStatus: intent === "submit" ? "submitted" : "draft", managerName,
      rosterChangeReason: isChange ? changeReason || null : null, rosterSubmittedAt: intent === "submit" ? new Date() : team.rosterSubmittedAt,
      ...(intent === "submit" ? { rosterReviewNote: null } : {}),
    } });
    await tx.auditEvent.create({ data: { actorId: me.id, action: intent === "submit" ? (isChange ? "roster.change_submit" : "roster.submit") : "roster.save_draft", objectType: "Team", objectId: teamId, reason: changeReason || null, after: { version, players: players.length } } });
  });

  revalidatePath("/portal/county");
  revalidatePath("/admin/entries");
  const duplicates = await findDuplicates(teamId, team.sportId, players.map((p) => p.name));
  return { ok: true, duplicates, message: intent === "submit" ? "Submitted for review. You'll see the decision here." : "Draft saved." };
}

const reviewSchema = z.object({ teamId: z.string().uuid(), decision: z.enum(["approve", "reject"]), note: z.string().trim().max(500).optional() });
export type ReviewRosterState = { ok?: string; error?: string } | undefined;

export async function reviewRoster(_prev: ReviewRosterState, formData: FormData): Promise<ReviewRosterState> {
  const me = await getCurrentUser();
  if (!me || !me.roles.some((r) => ROSTER_ADMINS.includes(r))) return { error: "Only competition admins can review rosters." };
  const parsed = reviewSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Invalid request." };
  const { teamId, decision, note } = parsed.data;
  if (decision === "reject" && (!note || note.length < 5)) return { error: "Tell the county what to change (at least 5 characters)." };
  const team = await prisma.team.findUnique({ where: { id: teamId } });
  if (!team || team.rosterStatus !== "submitted") return { error: "This roster isn't waiting for review." };

  await prisma.$transaction([
    prisma.team.update({ where: { id: teamId }, data: decision === "approve"
      ? { rosterStatus: "approved", approvedRosterVersion: team.rosterVersion, rosterReviewNote: note || null }
      : { rosterStatus: "rejected", rosterReviewNote: note } }),
    prisma.rosterEntry.updateMany({ where: { teamId, version: team.rosterVersion }, data: { status: decision === "approve" ? "approved" : "rejected", reviewNote: note || null } }),
    prisma.auditEvent.create({ data: { actorId: me.id, action: `roster.${decision}`, objectType: "Team", objectId: teamId, reason: note || null, after: { version: team.rosterVersion } } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: decision === "approve" ? "Roster approved — players can now be named in match events." : "Sent back to the county with your note." };
}
