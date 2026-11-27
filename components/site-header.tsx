"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const main = [["Matches", "/fixtures"], ["Live", "/live"], ["Results", "/results"], ["Tables", "/standings"], ["Counties", "/counties"], ["Sports", "/sports"]];
const more = [["Competition", "/competitions"], ["Giving race", "/giving-race"], ["News", "/news"], ["Fan zone", "/fan-zone"], ["Players", "/players"], ["History", "/history"], ["Daily reports", "/daily-reports"], ["Brand", "/brand"]];

export function SiteHeader() {
  const pathname = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  const moreMenu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { menu.current?.removeAttribute("open"); moreMenu.current?.removeAttribute("open"); }, [pathname]);
  const cur = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  const links = (list: string[][]) => list.map(([name, href]) => <Link key={href} href={href} aria-current={cur(href)}>{name}</Link>);
  return <header className="hd">
    <div className="hd-in">
      <Link className="hd-brand" href="/" aria-label="National County Sports Meet home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/official-emblem.png" alt="" width={30} height={40} />
        <span><small>National County</small>Sports Meet</span>
      </Link>
      <nav className="hd-nav" aria-label="Main">{links(main)}
        <details className="hd-more" ref={moreMenu}><summary>More</summary><div className="hd-pop">{links(more)}</div></details>
      </nav>
      <Link className="btn btn-red hd-cta" href="/tickets">Tickets</Link>
      <details className="hd-menu" ref={menu}>
        <summary aria-label="Menu"><span /><span /><span /></summary>
        <nav className="hd-sheet" aria-label="All pages">
          <div>{links(main)}</div>
          <div>{links(more)}</div>
          <Link className="btn btn-red" href="/tickets">Get tickets</Link>
        </nav>
      </details>
    </div>
  </header>;
}
