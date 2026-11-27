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
    <section className="h-hero">
      <div className="h-hero-bg" aria-hidden="true" />
      <div className="h-hero-inner">
        <div className="h-hero-copy">
          <span className="h-chip"><span className="h-dot" /> 2026/27 Season · Opens Dec 5</span>
          <h1>15 counties.<br /><span>One heartbeat.</span></h1>
          <p>Football, basketball and kickball bring every corner of Liberia together. Follow every match, every table and every county.</p>
          <div className="h-actions">
            <Link className="h-btn h-btn-primary" href="/tickets">Get tickets</Link>
            <Link className="h-btn h-btn-ghost" href="/fixtures">View fixtures →</Link>
          </div>
          <Countdown to={OPENING} />
        </div>

        {next && <Link className="h-next" href={`/fixtures/${next.id}`}>
          <div className="h-next-head"><span className="h-live-label">{isLive ? "● Live now" : "Up next"}</span><span>{next.sport} · Group {next.group}</span></div>
          <div className="h-next-teams">
            <div><Flag name={next.home} size={84} /><b>{next.home}</b></div>
            <div className="h-next-mid">{isLive ? <><strong>{next.homeScore} – {next.awayScore}</strong><small>In progress</small></> : <><strong>{next.time}</strong><small>{fmtDay(next.date)}</small></>}</div>
            <div><Flag name={next.away} size={84} /><b>{next.away}</b></div>
          </div>
          <div className="h-next-foot"><span>📍 {next.venue}, {next.city}</span><span className="h-arrow">Match centre →</span></div>
        </Link>}
      </div>

      <div className="h-stats">
        {[["15", "Counties"], ["3", "Sports"], ["4", "Groups"], [String(fixtures.length), "Fixtures announced"]].map(([n, l]) =>
          <div key={l}><b>{n}</b><span>{l}</span></div>)}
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
