"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const links = [
  ["Competitions", "/competitions"], ["Sports", "/sports"], ["Matches", "/fixtures"],
  ["Live", "/live"], ["Results", "/results"], ["Standings", "/standings"], ["Counties", "/counties"],
];
const moreLinks = [["Giving race", "/giving-race"], ["News", "/news"], ["Fan zone", "/fan-zone"], ["Players", "/players"], ["History", "/history"], ["Daily reports", "/daily-reports"]];

export function SiteHeader() {
  const pathname = usePathname();
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const moreMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { mobileMenu.current?.removeAttribute("open"); moreMenu.current?.removeAttribute("open"); }, [pathname]);
  const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return <>
    <div className="top-strip"><span className="pulse-dot" /> 2026/27 MEET OPENS DECEMBER 5 <Link href="/fixtures">See the schedule <span aria-hidden="true">→</span></Link></div>
    <header className="site-header">
      <Link className="site-brand" href="/" aria-label="Liberia National Counties Meet home"><Logo size={42} /></Link>
      <nav className="desktop-nav" aria-label="Main navigation">{links.map(([name, href]) => <Link href={href} key={href} aria-current={active(href) ? "page" : undefined}>{name}</Link>)}</nav>
      <details className="desktop-more" ref={moreMenu}><summary>More</summary><nav aria-label="More pages">{moreLinks.map(([name, href]) => <Link href={href} key={href} aria-current={active(href) ? "page" : undefined}>{name}</Link>)}</nav></details>
      <Link className="donate-cta" href="/tickets">Tickets <span aria-hidden="true">→</span></Link>
      <details className="mobile-nav" ref={mobileMenu}><summary aria-label="Open site navigation">☰</summary><nav aria-label="Mobile navigation">{links.map(([name, href]) => <Link href={href} key={href} aria-current={active(href) ? "page" : undefined}>{name}</Link>)}{moreLinks.map(([name, href]) => <Link href={href} key={href} aria-current={active(href) ? "page" : undefined}>{name}</Link>)}</nav></details>
    </header>
  </>;
}
