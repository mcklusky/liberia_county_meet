import Link from "next/link";

const columns: [string, [string, string][]][] = [
  ["Follow", [["Matches", "/fixtures"], ["Live", "/live"], ["Results", "/results"], ["Tables", "/standings"], ["Sports", "/sports"]]],
  ["Counties", [["All counties", "/counties"], ["Giving race", "/giving-race"], ["Fan zone", "/fan-zone"], ["Players", "/players"]]],
  ["The meet", [["Competition", "/competitions"], ["News", "/news"], ["History", "/history"], ["Daily reports", "/daily-reports"], ["Brand", "/brand"]]],
];

export function SiteFooter() {
  return <footer className="ft">
    <div className="ft-flag" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /></div>
    <div className="ft-in">
      <div className="ft-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/official-emblem.png" alt="" width={54} height={72} />
        <p><b>National County Sports Meet</b>Football, basketball and kickball between Liberia&apos;s 15 counties, played every season since 1956.</p>
        <Link className="btn btn-red" href="/tickets">Get tickets</Link>
      </div>
      {columns.map(([title, links]) => <nav key={title} aria-label={title}><h2>{title}</h2>{links.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</nav>)}
    </div>
    <div className="ft-base"><span>© 2026 National County Sports Meet, Monrovia</span><span>Schedules are provisional until the Ministry of Youth and Sports confirms them. <a href="/login">Staff sign-in</a></span></div>
  </footer>;
}
