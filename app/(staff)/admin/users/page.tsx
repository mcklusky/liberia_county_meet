import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { roleLabels } from "@/lib/areas";
import type { Role } from "@/lib/access";
import { setActive } from "./actions";
import { CreateStaffForm, ResetPasswordButton } from "./staff-forms";

export const metadata = { title: "Users & roles | Admin" };

export default async function UsersPage() {
  const me = await getCurrentUser();
  const canManage = !!me?.roles.some((r) => r === "platform_super_admin" || r === "competition_director");
  const [users, counties] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: "asc" }, include: { roles: { include: { county: true } } } }),
    prisma.county.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const roles = Object.entries(roleLabels).filter(([r]) => r !== "platform_super_admin") as [string, string][];

  return <div className="admin-main">
    <div className="admin-topline"><div><div className="eyebrow">ACCESS CONTROL</div><h1>Users & roles</h1><p className="intro-copy">Create staff accounts and control who can open each area.</p></div></div>
    <div className="access-plan-grid">
      {canManage ? <CreateStaffForm roles={roles} counties={counties} /> : <section className="admin-panel"><h2>View only</h2><p className="muted-note">Only a super admin or competition director can create or change accounts.</p></section>}
      <aside className="admin-notice"><b>How access works</b><span>Each person signs in at /login with their email and password. Their role decides which areas they can open; county roles only see their own county. Deactivating an account signs the person out straight away.</span></aside>
    </div>
    <section className="admin-panel access-proposal-list">
      <div className="access-list-heading"><h2>Staff accounts</h2><span>{users.length} total · {users.filter((u) => u.isActive).length} active</span></div>
      {users.map((u) => <article key={u.id} className={u.isActive ? "" : "user-inactive"}>
        <div>
          <b>{u.name ?? u.email}{u.id === me?.id && " (you)"}</b>
          <span>{u.email}</span>
          <span>{u.roles.map((r) => `${roleLabels[r.role as Role] ?? r.role}${r.county ? ` · ${r.county.name}` : ""}`).join(", ") || "No role"}</span>
          <small>{u.isActive ? "Active" : "Deactivated"} · {u.lastLoginAt ? `Last sign-in ${u.lastLoginAt.toLocaleString("en-GB")}` : "Never signed in"}</small>
        </div>
        {canManage && u.id !== me?.id && <div className="user-actions">
          <ResetPasswordButton id={u.id} />
          <form action={setActive}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="active" value={String(!u.isActive)} /><button className={`action-button${u.isActive ? " danger" : ""}`}>{u.isActive ? "Deactivate" : "Reactivate"}</button></form>
        </div>}
      </article>)}
    </section>
  </div>;
}
