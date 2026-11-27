import { LoginForm } from "./login-form";

export const metadata = { title: "Staff sign in | Liberia County Meet" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const notice = error === "forbidden" ? "Your account doesn't have access to that area. Sign in with a different account or ask an admin." : undefined;
  return <section className="auth">
    <div className="auth-card">
      <span className="h-eyebrow">Staff access</span>
      <h1>Sign in</h1>
      <p>For competition admins, county officials, match officials, ticket agents and gate staff.</p>
      <LoginForm next={next} notice={notice} />
      <small>No account? Ask your competition administrator to create one.</small>
    </div>
  </section>;
}
