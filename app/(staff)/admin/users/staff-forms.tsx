"use client";

import { useActionState, useState } from "react";
import { createStaff, resetPassword, type CreateState } from "./actions";

function Credentials({ state, title }: { state: CreateState; title: string }) {
  if (!state?.created) return null;
  return <div className="cred-box" role="status">
    <b>{title}</b>
    <span>Share these with the person privately. The password is shown only once.</span>
    <dl><dt>Email</dt><dd>{state.created.email}</dd><dt>Password</dt><dd><code>{state.created.password}</code></dd></dl>
  </div>;
}

export function CreateStaffForm({ roles, counties }: { roles: [string, string][]; counties: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createStaff, undefined);
  const [role, setRole] = useState(roles[0][0]);
  const needsCounty = role === "county_admin" || role === "team_manager";
  return <form action={action} className="admin-panel access-proposal-form">
    <h2>Create a staff account</h2>
    <label>Full name<input name="name" required placeholder="e.g. Comfort Kollie" /></label>
    <label>Email address<input name="email" type="email" required placeholder="person@example.org" /></label>
    <label>Role<select name="role" value={role} onChange={(e) => setRole(e.target.value)}>{roles.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
    {needsCounty && <label>County<select name="countyId" required defaultValue=""><option value="" disabled>Choose a county</option>{counties.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
    <button className="action-button primary" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
    {state?.error && <p className="form-message auth-alert" role="alert">{state.error}</p>}
    <Credentials state={state} title="Account created" />
  </form>;
}

export function ResetPasswordButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return <form action={action} className="reset-form">
    <input type="hidden" name="id" value={id} />
    <button className="action-button" disabled={pending}>{pending ? "Resetting…" : "Reset password"}</button>
    {state?.error && <span className="auth-alert">{state.error}</span>}
    <Credentials state={state} title="New password" />
  </form>;
}
