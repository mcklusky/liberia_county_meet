"use server";

import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { roleLabels } from "@/lib/areas";

const MANAGERS = ["platform_super_admin", "competition_director"];
const COUNTY_ROLES = ["county_admin", "team_manager"];
const ASSIGNABLE = Object.keys(roleLabels).filter((r) => r !== "platform_super_admin") as [string, ...string[]];

async function requireManager() {
  const me = await getCurrentUser();
  if (!me || !me.roles.some((r) => MANAGERS.includes(r))) throw new Error("Only a super admin or competition director can manage staff accounts.");
  return me;
}

export type CreateState = { error?: string; created?: { email: string; password: string } } | undefined;

const createSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  name: z.string().trim().min(2, "Enter the person's name.").max(100),
  role: z.enum(ASSIGNABLE),
  countyId: z.string().uuid().optional().or(z.literal("")),
});

export async function createStaff(_prev: CreateState, formData: FormData): Promise<CreateState> {
  let me;
  try { me = await requireManager(); } catch (e) { return { error: (e as Error).message }; }
  const parsed = createSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, name, role, countyId } = parsed.data;
  if (COUNTY_ROLES.includes(role) && !countyId) return { error: "Choose the county this person represents." };
  if (await prisma.user.findUnique({ where: { email } })) return { error: "An account with that email already exists." };

  const competition = await prisma.competition.findFirst({ orderBy: { createdAt: "desc" } });
  const password = randomBytes(9).toString("base64url");
  const user = await prisma.user.create({
    data: {
      email, name, passwordHash: await bcrypt.hash(password, 12),
      roles: { create: { role, competitionId: competition?.id, organizationId: competition?.organizationId, countyId: COUNTY_ROLES.includes(role) ? countyId : undefined } },
    },
  });
  await prisma.auditEvent.create({ data: { actorId: me.id, action: "user.create", objectType: "User", objectId: user.id, after: { email, name, role, countyId: countyId || null } } });
  revalidatePath("/admin/users");
  return { created: { email, password } };
}

export async function setActive(formData: FormData) {
  const me = await requireManager();
  const id = z.string().uuid().parse(formData.get("id"));
  const active = formData.get("active") === "true";
  if (id === me.id) throw new Error("You can't deactivate your own account.");
  await prisma.user.update({ where: { id }, data: { isActive: active } });
  await prisma.auditEvent.create({ data: { actorId: me.id, action: active ? "user.activate" : "user.deactivate", objectType: "User", objectId: id } });
  revalidatePath("/admin/users");
}

export async function resetPassword(_prev: CreateState, formData: FormData): Promise<CreateState> {
  let me;
  try { me = await requireManager(); } catch (e) { return { error: (e as Error).message }; }
  const id = z.string().uuid().parse(formData.get("id"));
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return { error: "User not found." };
  const password = randomBytes(9).toString("base64url");
  await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
  await prisma.auditEvent.create({ data: { actorId: me.id, action: "user.password_reset", objectType: "User", objectId: id } });
  return { created: { email: user.email, password } };
}
