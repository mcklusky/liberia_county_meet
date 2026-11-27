"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { APPROVERS } from "@/lib/scoring";

export type ReviewState = { error?: string; ok?: string } | undefined;

const schema = z.object({
  resultId: z.string().uuid(),
  decision: z.enum(["approve", "reject", "dispute"]),
  note: z.string().trim().max(500).optional(),
});

export async function reviewResult(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const me = await getCurrentUser();
  if (!me || !me.roles.some((r) => APPROVERS.includes(r))) return { error: "Only a results approver or competition director can review results." };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Invalid request." };
  const { resultId, decision, note } = parsed.data;
  if (decision !== "approve" && (!note || note.length < 5)) return { error: "Add a note (at least 5 characters) explaining why." };

  const result = await prisma.result.findUnique({ where: { id: resultId }, include: { fixture: true } });
  if (!result || !["submitted", "disputed"].includes(result.status)) return { error: "This result has already been reviewed." };
  // Whoever submitted a result can't also approve it (separation of duties), unless they're the platform super admin.
  if (decision === "approve" && result.submittedBy === me.id && !me.roles.includes("platform_super_admin")) return { error: "You submitted this result, so someone else must approve it." };

  const resultStatus = decision === "approve" ? "approved" : decision === "reject" ? "voided" : "disputed";
  // Rejected results go back to the official (fixture "completed") so they can correct the timeline and resubmit.
  const fixtureStatus = decision === "approve" ? "approved" : decision === "reject" ? "completed" : "disputed";
  await prisma.$transaction([
    prisma.result.update({ where: { id: resultId }, data: { status: resultStatus, reviewedBy: me.id, reviewedAt: new Date(), reviewNote: note || null } }),
    prisma.fixture.update({ where: { id: result.fixtureId }, data: { status: fixtureStatus } }),
    prisma.auditEvent.create({ data: { actorId: me.id, action: `result.${decision}`, objectType: "Result", objectId: resultId, reason: note || null, after: { homeScore: result.homeScore, awayScore: result.awayScore } } }),
  ]);
  revalidatePath("/", "layout");
  return { ok: decision === "approve" ? "Approved — standings updated." : decision === "reject" ? "Sent back to the match official." : "Marked as disputed." };
}
