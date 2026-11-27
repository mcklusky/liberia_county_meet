"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: <path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4Z" /> },
  { href: "/fixtures", label: "Matches", icon: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></> },
  { href: "/live", label: "Live", icon: <path d="M3 12h4l2.5-6 5 12 2.5-6h4" /> },
  { href: "/standings", label: "Tables", icon: <path d="M5 5h14M5 10h14M5 15h14M5 20h9" /> },
  { href: "/counties", label: "Counties", icon: <path d="M6 21V4h11l-2 4 2 4H6" /> },
];

export function MobileTabBar() {
  const pathname = usePathname();
  return <nav className="tb" aria-label="Quick navigation">{items.map((it) => {
    const on = it.href === "/" ? pathname === "/" : pathname === it.href || pathname.startsWith(`${it.href}/`);
    return <Link key={it.href} href={it.href} aria-current={on ? "page" : undefined}>
      <svg viewBox="0 0 24 24" aria-hidden="true">{it.icon}</svg><span>{it.label}</span>
    </Link>;
  })}</nav>;
}
