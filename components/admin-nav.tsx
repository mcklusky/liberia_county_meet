"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 16px stroke icons (simple inline paths keep this dependency-free).
const I: Record<string, string> = {
  home: "M3 10.5 10 4l7 6.5V17a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1z",
  trophy: "M6 3h8v4a4 4 0 0 1-8 0zM6 5H3v1a3 3 0 0 0 3 3M14 5h3v1a3 3 0 0 1-3 3M10 11v3M7 17h6M8 14h4v3H8z",
  ball: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 7l3 2-1 3.5H8L7 9z",
  users: "M7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 17a5 5 0 0 1 10 0M13 4a3 3 0 0 1 0 5M15 12a5 5 0 0 1 3 5",
  calendar: "M4 5h12v12H4zM4 9h12M8 3v4M12 3v4",
  megaphone: "M4 8v4h3l6 4V4L7 8zM15 8a3 3 0 0 1 0 4",
  live: "M10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM6 6a6 6 0 0 0 0 8M14 6a6 6 0 0 1 0 8M3.5 3.5a10 10 0 0 0 0 13M16.5 3.5a10 10 0 0 1 0 13",
  check: "M4 10.5 8 14l8-8",
  ticket: "M3 7a2 2 0 0 0 0 4v3h14v-3a2 2 0 0 1 0-4V4H3zM11 4v10",
  card: "M3 5h14v10H3zM3 8h14M6 12h3",
  cash: "M3 6h14v8H3zM10 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
  gate: "M4 17V6l6-3 6 3v11M8 17v-5h4v5",
  chart: "M4 16V9M9 16V5M14 16v-4M3 17h14",
  shield: "M10 3 4 5v5c0 4 3 6 6 7 3-1 6-3 6-7V5z",
  log: "M5 3h10v14H5zM8 7h4M8 10h4M8 13h2",
};

export const navGroups: [string, [string, string, string][]][] = [
  ["", [["Overview", "/admin", "home"]]],
  ["Competition", [["Competitions", "/admin/competition", "trophy"], ["Sports & divisions", "/admin/sports", "ball"], ["Rosters", "/admin/entries", "users"], ["Fixtures", "/admin/fixtures", "calendar"], ["Announcements", "/admin/announcements", "megaphone"]]],
  ["Match day", [["Live scoring", "/official", "live"], ["Result approvals", "/admin/results", "check"]]],
  ["Tickets", [["Ticketing", "/admin/ticketing", "ticket"], ["Orders & payments", "/admin/orders", "card"], ["Ticket agent", "/agent", "cash"], ["Gate scanners", "/gate", "gate"]]],
  ["Administration", [["Reports", "/admin/reports", "chart"], ["Users & roles", "/admin/users", "shield"], ["Audit log", "/admin/audit", "log"]]],
];

export function AdminNav({ badges, collapsed = false }: { badges: Record<string, number>; collapsed?: boolean }) {
  const path = usePathname();
  const active = (href: string) => href === "/admin" ? path === "/admin" : path === href || path.startsWith(`${href}/`);
  return <nav className="adm-nav" aria-label="Admin">
    {navGroups.map(([title, items]) => <div key={title || "main"} className="adm-nav-group">
      {title && <p>{title}</p>}
      {items.map(([name, href, icon]) => <Link key={href} href={href} aria-current={active(href) ? "page" : undefined} title={collapsed ? name : undefined} aria-label={collapsed ? name : undefined}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={I[icon]} /></svg>
        <span>{name}</span>
        {badges[href] ? <em aria-label={`${badges[href]} waiting`}>{badges[href]}</em> : null}
      </Link>)}
    </div>)}
  </nav>;
}
