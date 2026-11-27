import Link from "next/link";
import { logout } from "@/app/(staff)/login/actions";
import { roleLabels } from "@/lib/areas";
import type { Role } from "@/lib/access";

export function StaffBar({ user }: { user: { email: string; name: string | null; roles: string[] } }) {
  const label = user.roles.map((r) => roleLabels[r as Role] ?? r).join(", ");
  return <div className="staff-bar">
    <span className="staff-avatar" aria-hidden="true">{(user.name ?? user.email).slice(0, 1).toUpperCase()}</span>
    <Link className="staff-who" href="/account" title="My account & password"><b>{user.name ?? user.email}</b><small>{label}</small></Link>
    <form action={logout}><button className="staff-signout">Sign out</button></form>
  </div>;
}
