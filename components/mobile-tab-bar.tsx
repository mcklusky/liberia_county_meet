"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></> },
  { href: "/fixtures", label: "Matches", icon: <><circle cx="12" cy="12" r="9"/><path d="m12 3 2.4 4.2 4.8.8-.7 4.7 2.5 3.8-4.2 2.1-2 4.4-4.7-1.3-4.1 2.3-.6-4.8-3.8-2.8 2.7-4-1-4.7 4.8-.3L12 3Z"/></> },
  { href: "/live", label: "Live", icon: <><path d="M2 12h4l3-8 5 16 3-8h5"/></> },
  { href: "/counties", label: "Counties", icon: <><path d="M3 20h18M5 20V9l7-5 7 5v11"/><path d="M9 20v-6h6v6M8 10h.01M16 10h.01"/></> },
];

export function MobileTabBar() {
  const pathname = usePathname();
  if (["/admin", "/official", "/agent", "/gate", "/portal"].some((prefix) => pathname.startsWith(prefix))) return null;
  return <nav className="mobile-tab-bar" aria-label="Quick navigation">{items.map((item) => {
    const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
    return <Link href={item.href} key={item.href} aria-current={active ? "page" : undefined} className={active ? "active" : ""}><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{item.icon}</svg><span>{item.label}</span></Link>;
  })}</nav>;
}
