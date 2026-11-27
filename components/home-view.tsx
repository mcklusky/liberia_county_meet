import Link from "next/link";
import { givingRace, news, season, type County, type Fixture } from "@/lib/site-data";
import type { StandingTeam } from "@/lib/standings";
import { Kit } from "@/components/site/kit";
import { Countdown } from "@/components/site/countdown";
import { Flag, MatchRow, SectionHead, fmtDay } from "@/components/site/ui";

const OPENING = "2026-12-05T18:00:00Z"; // 6:00 PM Monrovia (GMT)

export function HomeView({ fixtures, counties, tables }: { fixtures: Fixture[]; counties: County[]; tables: Record<string, StandingTeam[]> }) {
  const open = fixtures.filter((f) => f.status === "scheduled" || f.status === "live");
  const next = open.find((f) => f.status === "live") ?? open[0] ?? fixtures[0];
  const upcoming = open.filter((f) => f.id !== next?.id).slice(0, 6);
  const played = Object.values(tables).flat().some((t) => t.played > 0);
  const isLive = next?.status === "live";

  return <div className="home">
    <section className="hero">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="hero-photo" src="/img/hero.jpg" alt="" />
      <div className="hero-stripes" aria-hidden="true">{Array.from({ length: 11 }, (_, i) => <span key={i} style={{ "--i": i } as React.CSSProperties} />)}</div>
      <div className="hero-in">
        <div className="hero-canton">
          <svg className="hero-star" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.5 2.9 7.1 7.6.5-5.9 4.9 1.9 7.5L12 17.4l-6.5 4.1 1.9-7.5-5.9-4.9 7.6-.5Z" /></svg>
          <h1>Fifteen counties play for one&nbsp;flag</h1>
          <p>The 2026/27 National County Sports Meet kicks off on 5 December. Football, basketball and kickball, county against county, across Liberia.</p>
          <Countdown to={OPENING} />
          <div className="hero-actions">
            <Link className="btn btn-red" href="/tickets">Get tickets</Link>
            <Link className="btn btn-line" href="/fixtures">See all matches</Link>
          </div>
        </div>

        {next && <Link className={`nx${isLive ? " is-live" : ""}`} href={`/fixtures/${next.id}`}>
          <span className="nx-label">{isLive ? <><i className="dot" />Live now</> : "Opening match"}</span>
          <div className="nx-teams">
            <div className="nx-side nx-home"><Kit county={next.home} size={84} /><b>{next.home}</b></div>
            <div className="nx-mid">{isLive ? <strong>{next.homeScore}<i>–</i>{next.awayScore}</strong> : <><strong>{next.time}</strong><span>{fmtDay(next.date)}</span></>}</div>
            <div className="nx-side nx-away"><Kit county={next.away} size={84} /><b>{next.away}</b></div>
          </div>
          <span className="nx-foot">{next.sport}, Group {next.group}<span>{next.venue}</span></span>
        </Link>}
      </div>
    </section>

    <div className="wrap">
      <section className="blk">
        <SectionHead title="Coming up" link={["Full schedule", "/fixtures"]} />
        <div className="ml-rows stagger">{upcoming.map((f) => <MatchRow key={f.id} f={f} />)}</div>
        <p className="note">{season.notice}</p>
      </section>

      <section className="blk home-split">
        <div>
          <SectionHead title="Group tables" link={["Full tables", "/standings"]} />
          <p className="note note-top">Men&apos;s football. {played ? "From approved results, provisional until the group stage ends." : "No matches played yet."}</p>
          <div className="mini-groups">
            {(["A", "B", "C", "D"] as const).map((g) => <div key={g} className="mini">
              <h3>Group {g}</h3>
              <ol>{(tables[g] ?? []).map((t) => <li key={t.teamId}><Flag name={t.name} size={22} /><span>{t.name}</span><b>{t.points}</b></li>)}</ol>
            </div>)}
          </div>
        </div>

        <aside className="give">
          <h2>Most generous county</h2>
          <strong>{givingRace.usd}</strong>
          <p>raised so far, plus {givingRace.local}, from {givingRace.supporters} supporters.</p>
          <ol>{givingRace.leaders.map((l) => <li key={l.county}><Flag name={l.county} size={26} /><span>{l.county}</span><b>{l.total}</b></li>)}</ol>
          <Link className="btn btn-gold" href="/giving-race">Give for your county</Link>
          <small>Reported {givingRace.reported}</small>
        </aside>
      </section>

      <section className="blk">
        <SectionHead title="Find your county" link={["All counties", "/counties"]} />
        <div className="kits">
          {counties.map((c) => <Link key={c.slug} href={`/counties/${c.slug}`} className="kit-tile">
            <Kit county={c.name} size={64} /><b>{c.name}</b><span>Group {c.group}</span>
          </Link>)}
        </div>
        <p className="note">Kits are illustrations in each county&apos;s flag colours, not official team strips.</p>
      </section>

      <section className="blk">
        <SectionHead title="News from the meet" link={["All news", "/news"]} />
        <div className="news">
          {news.slice(0, 3).map((n, i) => <Link key={n.slug} href={`/news/${n.slug}`} className={`story${i === 0 ? " story-lead" : ""}`}>
            <span className="story-cat">{n.category}</span><b>{n.title}</b>{i === 0 && <p>{n.summary}</p>}<time>{n.date}</time>
          </Link>)}
        </div>
      </section>
    </div>

    <section className="cta">
      <div className="wrap cta-in">
        <h2>Opening night: Grand Bassa against Lofa at the SKD Sports Complex.</h2>
        <Link className="btn btn-red" href="/tickets">Get tickets</Link>
      </div>
    </section>
  </div>;
}
