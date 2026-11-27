import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { formatTime, getStandings } from "@/lib/data";
import { CountyMark } from "@/components/fixture-card";
import { AutoRefresh } from "@/components/auto-refresh";
import { Countdown, MatchBoard, VenueChart, type BoardRow } from "@/components/admin-widgets";

export const metadata = { title: "Overview | Admin" };
const OPENING = "2026-12-05T16:00:00Z";
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

function Ring({ value }: { value: number }) {
  const r = 34, c = 2 * Math.PI * r;
  return <svg className="ring" viewBox="0 0 84 84" role="img" aria-label={`Readiness ${value}%`}>
    <circle cx="42" cy="42" r={r} className="ring-bg" />
    <circle cx="42" cy="42" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 42 42)" />
    <text x="42" y="47" textAnchor="middle">{value}%</text>
  </svg>;
}

export default async function AdminPage() {
  await connection();
  const [fixtures, teams, resultsPending, staffByRole, recent, tables] = await Promise.all([
    prisma.fixture.findMany({ orderBy: [{ scheduledAt: "asc" }], include: { venue: true, sport: true, group: true, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } }, assignments: { include: { user: true } } } }),
    prisma.team.findMany({ select: { rosterStatus: true, approvedRosterVersion: true } }),
    prisma.result.count({ where: { status: { in: ["submitted", "disputed"] } } }),
    prisma.roleAssignment.groupBy({ by: ["role"], _count: true, where: { user: { isActive: true } } }),
    prisma.auditEvent.findMany({ orderBy: { createdAt: "desc" }, take: 7, include: { actor: true } }),
    getStandings("football"),
  ]);

  const live = fixtures.filter((f) => f.status === "live");
  const open = fixtures.filter((f) => ["scheduled", "ready"].includes(f.status));
  const withOfficial = open.filter((f) => f.assignments.length).length;
  const timed = open.filter((f) => f.timeConfirmed).length;
  const approvedSquads = teams.filter((t) => t.approvedRosterVersion != null).length;
  const rostersPending = teams.filter((t) => t.rosterStatus === "submitted").length;
  const officials = staffByRole.find((r) => r.role === "match_official")?._count ?? 0;
  const countyStaff = staffByRole.filter((r) => r.role === "county_admin" || r.role === "team_manager").reduce((n, r) => n + r._count, 0);

  // Readiness = equal-weight average of the checks that must be complete before kick-off.
  const checks: [string, number, number, string][] = [
    ["Officials assigned", withOfficial, open.length, "/admin/fixtures"],
    ["Kick-off times confirmed", timed, open.length, "/admin/fixtures"],
    ["Squads approved", approvedSquads, teams.length, "/admin/entries"],
    ["County staff accounts", Math.min(countyStaff, 15), 15, "/admin/users"],
  ];
  const readiness = Math.round(checks.reduce((n, [, a, b]) => n + pct(a, b), 0) / checks.length);

  const board: BoardRow[] = fixtures.filter((f) => ["scheduled", "ready", "live", "postponed", "result_submitted", "completed"].includes(f.status)).map((f) => ({
    id: f.id, day: f.scheduledAt.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }), time: formatTime(f.scheduledAt, f.timeConfirmed),
    sport: f.sport.name, group: f.group?.code ?? "", home: f.homeTeam.county.name, away: f.awayTeam.county.name, venue: f.venue.name, city: f.venue.city,
    official: f.assignments[0] ? f.assignments[0].user.name ?? f.assignments[0].user.email : null, status: f.status,
    score: ["live", "completed", "result_submitted"].includes(f.status) ? `${f.homeScore}–${f.awayScore}` : null,
  }));

  const venueMap = new Map<string, { venue: string; city: string; count: number; sports: Set<string> }>();
  for (const f of fixtures) { const v = venueMap.get(f.venueId) ?? { venue: f.venue.name, city: f.venue.city, count: 0, sports: new Set() }; v.count++; v.sports.add(f.sport.name); venueMap.set(f.venueId, v); }
  const venues = [...venueMap.values()].sort((a, b) => b.count - a.count).map((v) => ({ ...v, sports: [...v.sports].join(", ") }));

  const todo: [number, string, string, "bad" | "warn" | "info"][] = [
    [resultsPending, "Results to approve", "/admin/results", "bad"],
    [rostersPending, "Rosters to review", "/admin/entries", "info"],
    [open.length - withOfficial, "Matches without an official", "/admin/fixtures", "warn"],
    [open.length - timed, "Kick-off times still TBA", "/admin/fixtures", "warn"],
  ];

  return <div className="admin-main ov3">
    {live.length > 0 && <AutoRefresh seconds={15} />}

    <section className="ov3-hero">
      <div className="ov3-hero-main">
        <span className="ov3-season">2026/27 SEASON · MATCHDAY 1</span>
        <h1>Good {new Date().getUTCHours() < 12 ? "morning" : new Date().getUTCHours() < 17 ? "afternoon" : "evening"}. Here&apos;s the meet today.</h1>
        <div className="ov3-hero-facts">
          <div><small>Opening match in</small><Countdown to={OPENING} /></div>
          <div><small>Fixtures</small><b>{fixtures.length}</b></div>
          <div><small>Venues</small><b>{venues.length}</b></div>
          <div><small>Match officials</small><b>{officials}</b></div>
        </div>
      </div>
      <div className="ov3-ready">
        <Ring value={readiness} />
        <div><b>Season readiness</b><ul>{checks.map(([label, a, b, href]) => <li key={label}><Link href={href}><span>{label}</span><em>{a}/{b}</em></Link><span className="meter"><i style={{ width: `${pct(a, b)}%` }} /></span></li>)}</ul></div>
      </div>
    </section>

    {live.map((f) => <Link key={f.id} href={`/official/${f.id}`} className="ov3-live"><span className="chip chip-live">● Live</span><b>{f.homeTeam.county.name} {f.homeScore}–{f.awayScore} {f.awayTeam.county.name}</b><span>{f.sport.name} · {f.venue.city}</span><em>Open scoring →</em></Link>)}

    <div className="ov3-grid">
      <section className="card ov3-board">
        <div className="card-h"><h2>Matchday board</h2><Link href="/admin/fixtures">Manage fixtures →</Link></div>
        <MatchBoard rows={board} />
      </section>

      <div className="ov2-col">
        <section className="card">
          <div className="card-h"><h2>Needs attention</h2><span>{todo.reduce((n, t) => n + t[0], 0)} open</span></div>
          <ul className="todo">{todo.map(([n, title, href, tone]) => <li key={title}><span className={`todo-n${n ? ` t-${tone}` : ""}`}>{n}</span><span className="todo-t"><b>{title}</b></span>{n > 0 ? <Link href={href}>Fix →</Link> : <span className="chip chip-good">✓ Done</span>}</li>)}</ul>
        </section>
        <section className="card">
          <div className="card-h"><h2>Matches per venue</h2><span>hover for detail</span></div>
          <div className="card-b"><VenueChart data={venues} /></div>
        </section>
      </div>
    </div>

    <div className="ov3-grid ov3-grid-b">
      <section className="card">
        <div className="card-h"><h2>Football groups</h2><Link href="/standings" target="_blank">Public table ↗</Link></div>
        <div className="grp-grid">{(["A", "B", "C", "D"] as const).map((g) => <div key={g} className="grp">
          <h3>Group {g}</h3>
          <table><thead><tr><th>#</th><th>County</th><th>P</th><th>GD</th><th>Pts</th></tr></thead>
            <tbody>{(tables[g] ?? []).map((r, i) => <tr key={r.teamId} className={i < 2 ? "q" : ""}><td>{i + 1}</td><td><CountyMark name={r.name} size="small" />{r.name}</td><td>{r.played}</td><td>{r.goalsFor - r.goalsAgainst}</td><td><b>{r.points}</b></td></tr>)}</tbody></table>
        </div>)}</div>
        <p className="legend"><span><i className="q-dot" />Top two qualify for the quarter-finals</span></p>
      </section>
      <section className="card">
        <div className="card-h"><h2>Recent activity</h2><Link href="/admin/audit">Audit log →</Link></div>
        {recent.length ? <ul className="act">{recent.map((a) => <li key={a.id}><i aria-hidden="true" /><span><b>{a.action.replace(/[._]/g, " ")}</b> · {a.actor?.name ?? a.actor?.email ?? "System"}</span><time>{a.createdAt.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time>{a.reason && <small>{a.reason}</small>}</li>)}</ul> : <p className="card-b muted-note">No activity yet.</p>}
      </section>
    </div>
  </div>;
}
