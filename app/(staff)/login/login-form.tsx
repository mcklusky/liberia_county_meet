"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  return <form action={action} className="auth-form">
    {notice && <p className="auth-alert" role="alert">{notice}</p>}
    {state?.error && <p className="auth-alert" role="alert">{state.error}</p>}
    <input type="hidden" name="next" value={next ?? ""} />
    <label>Email<input name="email" type="email" autoComplete="username" required defaultValue={state?.email} placeholder="you@example.org" /></label>
    <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
    <button className="h-btn h-btn-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
  </form>;
}
