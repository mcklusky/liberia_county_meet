"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdminNav, navGroups } from "@/components/admin-nav";

export type PaletteItem = { label: string; hint: string; href: string; kind: "Page" | "Fixture" | "County" | "Action" };
export type Alert = { label: string; count: number; href: string; tone: "bad" | "warn" | "info" };

const crumbs = (path: string) => {
  const flat = navGroups.flatMap(([g, items]) => items.map(([name, href]) => ({ g, name, href })));
  const hit = flat.filter((x) => path === x.href || path.startsWith(`${x.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
  return hit ? [hit.g || "Admin", hit.name] : ["Admin"];
};

function readCollapsed() { try { return localStorage.getItem("adm-collapsed") === "1"; } catch { return false; } }

export function AdminShell({ children, badges, items, alerts }: { children: React.ReactNode; badges: Record<string, number>; items: PaletteItem[]; alerts: Alert[] }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [menu, setMenu] = useState<"bell" | "new" | null>(null);
  useEffect(() => { setCollapsed(readCollapsed()); }, []);
  useEffect(() => { setMenu(null); }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); }
      if (e.key === "Escape") { setPalette(false); setMenu(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const toggle = () => { const v = !collapsed; setCollapsed(v); try { localStorage.setItem("adm-collapsed", v ? "1" : "0"); } catch { /* per-viewer convenience only */ } };
  const total = alerts.reduce((n, a) => n + a.count, 0);
  const [section, page] = crumbs(path);

  return <div className={`adm${collapsed ? " adm-collapsed" : ""}`}>
    <aside className="adm-side"><AdminNav badges={badges} collapsed={collapsed} /></aside>
    <div className="adm-content">
      <header className="adm-head">
        <button className="adm-icon-btn" onClick={toggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4h14v12H3zM8 4v12" /></svg>
        </button>
        <nav className="adm-crumbs" aria-label="Breadcrumb"><span>{section}</span>{page && <><i>/</i><b>{page}</b></>}</nav>
        <button className="adm-search" onClick={() => setPalette(true)}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM14 14l4 4" /></svg>
          <span>Search pages, fixtures, counties…</span><kbd>Ctrl K</kbd>
        </button>
        <div className="adm-head-right">
          <div className="adm-pop-wrap">
            <button className="adm-new" onClick={() => setMenu(menu === "new" ? null : "new")} aria-expanded={menu === "new"}>+ New</button>
            {menu === "new" && <div className="adm-pop" role="menu">
              {[["Fixture", "/admin/fixtures"], ["Staff account", "/admin/users"], ["Announcement", "/admin/announcements"], ["Roster (county portal)", "/portal/county"]].map(([l, h]) => <Link key={h} href={h} role="menuitem">{l}</Link>)}
            </div>}
          </div>
          <div className="adm-pop-wrap">
            <button className="adm-icon-btn adm-bell" onClick={() => setMenu(menu === "bell" ? null : "bell")} aria-expanded={menu === "bell"} aria-label={`Notifications, ${total} need attention`}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 14V9a5 5 0 0 1 10 0v5l1.5 2h-13zM8 17.5a2 2 0 0 0 4 0" /></svg>
              {total > 0 && <em>{total > 99 ? "99+" : total}</em>}
            </button>
            {menu === "bell" && <div className="adm-pop adm-pop-wide" role="menu">
              <p className="adm-pop-title">Needs attention</p>
              {alerts.filter((a) => a.count).length ? alerts.filter((a) => a.count).map((a) => <Link key={a.label} href={a.href} role="menuitem" className="adm-alert"><span className={`chip chip-${a.tone}`}>{a.count}</span>{a.label}</Link>) : <p className="adm-pop-empty">You&apos;re all caught up.</p>}
            </div>}
          </div>
        </div>
      </header>
      {menu && <div className="adm-scrim" onClick={() => setMenu(null)} />}
      {children}
    </div>
    {palette && <CommandPalette items={[...navGroups.flatMap(([g, list]) => list.map(([name, href]): PaletteItem => ({ label: name, hint: g || "Admin", href, kind: "Page" }))), ...items]} onClose={() => setPalette(false)} />}
  </div>;
}

function CommandPalette({ items, onClose }: { items: PaletteItem[]; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((x) => words.every((w) => `${x.label} ${x.hint} ${x.kind}`.toLowerCase().includes(w))).slice(0, 12);
  }, [q, items]);
  useEffect(() => { setI(0); }, [q]);
  const go = (x?: PaletteItem) => { if (!x) return; onClose(); router.push(x.href); };
  return <div className="cmdk-scrim" onClick={onClose}>
    <div className="cmdk" role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
      <div className="cmdk-in">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM14 14l4 4" /></svg>
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a page, county or match…" aria-label="Search"
          onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(v + 1, results.length - 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(v - 1, 0)); } if (e.key === "Enter") go(results[i]); }} />
        <kbd>Esc</kbd>
      </div>
      <ul className="cmdk-list" role="listbox">
        {results.length ? results.map((x, n) => <li key={x.href + x.label} role="option" aria-selected={n === i} className={n === i ? "on" : ""} onMouseEnter={() => setI(n)} onClick={() => go(x)}>
          <span className="cmdk-kind">{x.kind}</span><b>{x.label}</b><small>{x.hint}</small>
        </li>) : <li className="cmdk-empty">No matches for “{q}”.</li>}
      </ul>
      <div className="cmdk-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Ctrl</kbd><kbd>K</kbd> toggle</span></div>
    </div>
  </div>;
}
