"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CountyMark } from "@/components/fixture-card";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";
import { givingRace, news, season, type County, type Fixture } from "@/lib/site-data";
import type { StandingTeam } from "@/lib/standings";
import { Pictogram } from "@/components/site/pictogram";
import { MedalTable } from "@/components/site/medal-table";
import { Gallery } from "@/components/site/gallery";
import { photos } from "@/lib/gallery";

const OPENING = new Date("2026-12-05T18:00:00Z"); // 6:00 PM Monrovia (GMT)

function useCountdown(target: Date) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  if (left === null) return null;
  const s = Math.floor(left / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), mins: Math.floor((s % 3600) / 60), secs: s % 60 };
}

const fmtDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const pad = (n: number) => String(n).padStart(2, "0");

const sports = [
  { name: "Football", copy: "The marquee competition. Four groups, knockout glory.", href: "/sports" },
  { name: "Basketball", copy: "Fast breaks and county pride under the lights.", href: "/sports" },
  { name: "Kickball", copy: "Liberia's beloved game, played county against county.", href: "/sports" },
];

function MatchRow({ fixture }: { fixture: Fixture }) {
  return <Link className="h-match" href={`/fixtures/${fixture.id}`}>
    <div className="h-match-top"><span className="h-tag">{fixture.sport}</span><span>Group {fixture.group}</span></div>
    <div className="h-match-teams">
      <div><CountyMark name={fixture.home} /><b>{fixture.home}</b></div>
      <span className="h-vs">vs</span>
      <div><CountyMark name={fixture.away} /><b>{fixture.away}</b></div>
    </div>
    <div className="h-match-foot"><span>{fmtDate(fixture.date)} · {fixture.time}</span><span>{fixture.city}</span></div>
  </Link>;
}

export function HomeView({ fixtures, counties, tables }: { fixtures: Fixture[]; counties: County[]; tables: Record<string, StandingTeam[]> }) {
  const scheduled = fixtures.filter((f) => f.status === "scheduled" || f.status === "live");
  const next = scheduled.find((f) => f.status === "live") ?? scheduled[0] ?? fixtures[0];
  const upcoming = scheduled.filter((f) => f.id !== next?.id).slice(0, 6);
  const countdown = useCountdown(OPENING);
  const groups = (["A", "B", "C", "D"] as const).map((g) => ({ g, list: tables[g] ?? [] }));
  const played = Object.values(tables).flat().some((t) => t.played > 0);

  return <div className="h">
    {/* HERO */}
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
          <div className="h-countdown" aria-label="Countdown to opening match">
            {[["Days", countdown?.days], ["Hours", countdown?.hours], ["Mins", countdown?.mins], ["Secs", countdown?.secs]].map(([label, v]) =>
              <div key={label as string}><b>{v === undefined ? "--" : pad(v as number)}</b><small>{label}</small></div>)}
          </div>
        </div>

        {next && <Link className="h-next" href={`/fixtures/${next.id}`}>
          <div className="h-next-head"><span className="h-live-label">{next.status === "live" ? "● Live now" : "Up next"}</span><span>{next.sport} · Group {next.group}</span></div>
          <div className="h-next-teams">
            <div><CountyMark name={next.home} /><b>{next.home}</b></div>
            <div className="h-next-mid">{next.status === "live" ? <><strong>{next.homeScore} – {next.awayScore}</strong><small>In progress</small></> : <><strong>{next.time}</strong><small>{fmtDate(next.date)}</small></>}</div>
            <div><CountyMark name={next.away} /><b>{next.away}</b></div>
          </div>
          <div className="h-next-foot"><span>📍 {next.venue}, {next.city}</span><span className="h-arrow">Match centre →</span></div>
        </Link>}
      </div>

      <div className="h-stats">
        {[["15", "Counties"], ["3", "Sports"], ["4", "Groups"], [String(fixtures.length), "Fixtures announced"]].map(([n, l]) =>
          <div key={l}><b>{n}</b><span>{l}</span></div>)}
      </div>
    </section>

    {/* SPORTS */}
    <section className="h-section">
      <header className="h-head"><div><span className="h-eyebrow">Three sports</span><h2>One national stage</h2></div></header>
      <div className="h-sports">
        {sports.map((s) => <Link key={s.name} href={s.href} className="h-sport">
          <span className="h-sport-icon"><Pictogram sport={s.name} /></span><h3>{s.name}</h3><p>{s.copy}</p><span className="h-arrow">Explore →</span>
        </Link>)}
      </div>
    </section>

    {/* FIXTURES */}
    <section className="h-section">
      <header className="h-head"><div><span className="h-eyebrow">Matchday one</span><h2>Upcoming fixtures</h2></div><Link className="h-link" href="/fixtures">Full schedule →</Link></header>
      <div className="h-matches">{upcoming.map((f) => <MatchRow fixture={f} key={f.id} />)}</div>
      <p className="h-note">{season.notice}</p>
    </section>

    <div className="h-ad-wrap"><AdBanner ad={ads.home} /></div>

    {/* STANDINGS + GIVING */}
    <section className="h-section h-split">
      <div className="h-card">
        <header className="h-card-head"><div><span className="h-eyebrow">Men&apos;s football</span><h3>Group tables</h3></div><Link className="h-link" href="/standings">All standings →</Link></header>
        <div className="h-groups">
          {groups.map(({ g, list }) => <div key={g} className="h-group">
            <h4>Group {g}</h4>
            <ol>{list.map((c) => <li key={c.teamId}><CountyMark name={c.name} size="small" /><span>{c.name}</span><b>{c.points} pts</b></li>)}</ol>
          </div>)}
        </div>
        <p className="h-note">{played ? "From approved results · provisional until the group stage ends" : "Provisional · No matches played yet"}</p>
      </div>

      <div className="h-give">
        <span className="h-eyebrow h-eyebrow-light">National county giving race</span>
        <strong>{givingRace.usd}</strong>
        <p>raised + {givingRace.local} from {givingRace.supporters} supporters</p>
        <ol>{givingRace.leaders.map((l, i) => <li key={l.county}><span className="h-rank">{i + 1}</span><CountyMark name={l.county} size="small" /><span>{l.county}</span><b>{l.total}</b></li>)}</ol>
        <Link className="h-btn h-btn-light" href="/giving-race">Support your county</Link>
        <small>Reported {givingRace.reported}</small>
      </div>
    </section>

    {/* GALLERY */}
    <section className="h-section">
      <header className="h-head"><div><span className="h-eyebrow">In pictures</span><h2>Moments from the meet</h2></div><Link className="h-link" href="/history#pictures">More photos →</Link></header>
      <Gallery photos={photos.slice(0, 7)} />
    </section>

    {/* MEDAL TABLE */}
    <section className="h-section">
      <header className="h-head"><div><span className="h-eyebrow">Roll of honour</span><h2>Medal table</h2></div><Link className="h-link" href="/history">Full history →</Link></header>
      <MedalTable limit={8} />
    </section>

    {/* COUNTIES */}
    <section className="h-section">
      <header className="h-head"><div><span className="h-eyebrow">15 counties · 4 groups</span><h2>Find your county</h2></div><Link className="h-link" href="/counties">All counties →</Link></header>
      <div className="h-counties">
        {counties.map((c) => <Link key={c.slug} href={`/counties/${c.slug}`} className="h-county">
          <CountyMark name={c.name} /><span>{c.name}</span><small>Group {c.group}</small>
        </Link>)}
      </div>
    </section>

    {/* NEWS */}
    <section className="h-section">
      <header className="h-head"><div><span className="h-eyebrow">Latest</span><h2>News from the meet</h2></div><Link className="h-link" href="/news">All news →</Link></header>
      <div className="h-news">
        {news.slice(0, 3).map((n, i) => <Link key={n.slug} href={`/news/${n.slug}`} className={`h-story${i === 0 ? " h-story-lead" : ""}`}>
          <span className="h-tag">{n.category}</span><b>{n.title}</b><time>{n.date}</time>
        </Link>)}
      </div>
    </section>

    {/* CTA */}
    <section className="h-section">
      <div className="h-cta">
        <div><h2>Don&apos;t miss opening night.</h2><p>Grand Bassa vs Lofa · December 5 · Samuel Kanyon Doe Sports Complex</p></div>
        <Link className="h-btn h-btn-primary" href="/tickets">Get your tickets</Link>
      </div>
    </section>
  </div>;
}
