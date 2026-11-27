import Link from "next/link";
import { Logo } from "@/components/logo";

const columns: [string, [string, string][]][] = [
  ["Competition", [["Matches", "/fixtures"], ["Live", "/live"], ["Results", "/results"], ["Standings", "/standings"], ["Sports", "/sports"]]],
  ["Community", [["Counties", "/counties"], ["Giving race", "/giving-race"], ["Fan zone", "/fan-zone"], ["News", "/news"], ["History", "/history"]]],
  ["Tickets & info", [["Buy tickets", "/tickets"], ["Players", "/players"], ["Daily reports", "/daily-reports"]]],
];

export function SiteFooter() {
  return <footer className="f">
    <div className="f-inner">
      <div className="f-brand">
        <Link className="site-brand" href="/" aria-label="Liberia National Counties Meet home"><Logo size={46} onDark /></Link>
        <p>Football, basketball and kickball bring Liberia&apos;s 15 counties together on one national stage.</p>
        <Link className="h-btn h-btn-primary f-cta" href="/tickets">Get tickets</Link>
      </div>
      {columns.map(([title, links]) => <nav key={title} aria-label={title}><h4>{title}</h4>{links.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav>)}
    </div>
    <div className="f-bottom"><span>© 2026 National County Sports Meet · Monrovia, Liberia</span><span>Schedules are provisional until confirmed by organisers. · <a className="f-staff" href="/login">Staff</a></span></div>
  </footer>;
}
