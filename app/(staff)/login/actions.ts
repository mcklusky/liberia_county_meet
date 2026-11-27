"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, deleteSession } from "@/lib/session";
import { homeFor } from "@/lib/areas";

export type LoginState = { error?: string; email?: string } | undefined;

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1), next: z.string().optional() });
// Burns the same time as a real compare so unknown emails are not detectable by timing.
const DUMMY_HASH = bcrypt.hashSync("timing-equaliser", 12);

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password.", email: String(formData.get("email") ?? "") };
  const { email, password, next } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email }, include: { roles: true } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !user.passwordHash || !ok || !user.isActive) return { error: "That email and password don't match an active account.", email };

  const roles = user.roles.map((r) => r.role);
  await createSession(user.id, roles);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await prisma.auditEvent.create({ data: { actorId: user.id, action: "auth.login", objectType: "User", objectId: user.id } });

  // Only allow same-site relative redirects.
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
  redirect(safeNext ?? homeFor(roles));
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
