import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { homeFor, roleLabels } from "@/lib/areas";
import type { Role } from "@/lib/access";
import { PasswordForm } from "./password-form";

export const metadata = { title: "My account | Liberia County Meet" };

export default async function AccountPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login?next=/account");
  return <section className="auth">
    <div className="auth-card">
      <span className="h-eyebrow">My account</span>
      <h1>{me.name ?? me.email}</h1>
      <p>{me.email} · {me.assignments.map((a) => `${roleLabels[a.role as Role] ?? a.role}${a.county ? ` (${a.county.name})` : ""}`).join(", ")}</p>
      <PasswordForm />
      <small><Link href={homeFor(me.roles)}>← Back to my workspace</Link></small>
    </div>
  </section>;
}
