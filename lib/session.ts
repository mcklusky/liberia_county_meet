import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { canOpenArea } from "@/lib/areas";
import { SESSION_COOKIE, SESSION_DAYS, decrypt, encrypt } from "@/lib/session-token";

export async function createSession(userId: string, roles: string[]) {
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  const token = await encrypt({ userId, roles, expiresAt: expires.toISOString() });
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires });
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in user, re-read from the database on every request (so deactivation and role changes apply at once). */
export const getCurrentUser = cache(async () => {
  const session = await decrypt((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session?.userId) return null;
  const user = await prisma.user.findUnique({ where: { id: session.userId }, include: { roles: { include: { county: true } } } });
  if (!user || !user.isActive) return null;
  return { id: user.id, email: user.email, name: user.name, roles: user.roles.map((r) => r.role), assignments: user.roles };
});

/** Use at the top of protected layouts/pages and in every server action. */
export async function requireArea(area: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(area)}`);
  if (!canOpenArea(user.roles, area)) redirect("/login?error=forbidden");
  return user;
}
