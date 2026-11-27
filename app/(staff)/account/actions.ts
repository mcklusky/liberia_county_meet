"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export type PwState = { error?: string; ok?: string } | undefined;

const schema = z.object({
  current: z.string().min(1, "Enter your current password."),
  next: z.string().min(10, "New password must be at least 10 characters.").max(200),
  confirm: z.string(),
}).refine((d) => d.next === d.confirm, { message: "The two new passwords don't match.", path: ["confirm"] })
  .refine((d) => d.next !== d.current, { message: "Choose a password different from your current one.", path: ["next"] });

export async function changePassword(_prev: PwState, formData: FormData): Promise<PwState> {
  const me = await getCurrentUser();
  if (!me) return { error: "Your session has expired. Sign in again." };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const user = await prisma.user.findUnique({ where: { id: me.id } });
  if (!user?.passwordHash || !(await bcrypt.compare(parsed.data.current, user.passwordHash))) return { error: "Your current password is incorrect." };
  await prisma.user.update({ where: { id: me.id }, data: { passwordHash: await bcrypt.hash(parsed.data.next, 12) } });
  await prisma.auditEvent.create({ data: { actorId: me.id, action: "user.password_change", objectType: "User", objectId: me.id } });
  return { ok: "Password changed. Use it next time you sign in." };
}
