"use client";

import { useActionState } from "react";
import { changePassword } from "./actions";

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return <form action={action} className="auth-form" key={state?.ok}>
    {state?.error && <p className="auth-alert" role="alert">{state.error}</p>}
    {state?.ok && <p className="auth-alert ok-message" role="status">{state.ok}</p>}
    <label>Current password<input name="current" type="password" autoComplete="current-password" required /></label>
    <label>New password <small>at least 10 characters</small><input name="next" type="password" autoComplete="new-password" minLength={10} required /></label>
    <label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" minLength={10} required /></label>
    <button className="h-btn h-btn-primary" disabled={pending}>{pending ? "Saving…" : "Change password"}</button>
  </form>;
}
