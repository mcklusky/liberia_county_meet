import Link from "next/link";
import { Logo } from "@/components/logo";
import { canOpenArea } from "@/lib/areas";
import { StaffBar } from "@/components/staff-bar";

const areas: [string, string, string][] = [
  ["Admin", "/admin", "/admin"],
  ["County portal", "/portal/county", "/portal"],
  ["Officials", "/official", "/official"],
  ["Gate", "/gate", "/gate"],
  ["Ticket agent", "/agent", "/agent"],
];

export function StaffTopbar({ user }: { user: { email: string; name: string | null; roles: string[] } | null }) {
  const mine = user ? areas.filter(([, , area]) => canOpenArea(user.roles, area)) : [];
  return <header className="st-bar">
    <Link className="st-brand" href={user ? mine[0]?.[1] ?? "/account" : "/login"}>
      <Logo size={30} onDark /><span className="st-label">Staff workspace</span>
    </Link>
    {mine.length > 1 && <nav className="st-nav" aria-label="Staff areas">{mine.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav>}
    <div className="st-right">
      <Link className="st-public" href="/" target="_blank" rel="noopener">View public site ↗</Link>
      {user && <StaffBar user={user} />}
    </div>
  </header>;
}
