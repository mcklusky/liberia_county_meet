import Link from "next/link";
import type { Fixture } from "@/lib/site-data";
import { Kit, slugOf } from "@/components/site/kit";

/** Page opening: title, optional lead and context line. Every public page except home starts with this. */
export function PageHead({ title, lead, context, children }: { title: React.ReactNode; lead?: React.ReactNode; context?: React.ReactNode; children?: React.ReactNode }) {
  return <header className="ph">
    <div className="ph-in">
      {context && <p className="ph-context">{context}</p>}
      <h1 className="ph-title">{title}</h1>
      {lead && <p className="ph-lead">{lead}</p>}
      {children}
    </div>
    <div className="ph-stripes" aria-hidden="true" />
  </header>;
}

export function SectionHead({ title, link }: { title: string; link?: [string, string] }) {
  return <div className="sh"><h2>{title}</h2>{link && <Link href={link[1]}>{link[0]}</Link>}</div>;
}

/** Round county flag. */
export function Flag({ name, size = 28 }: { name: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="flag" src={`/img/flags/${slugOf(name)}.png`} alt="" width={size} height={size} loading="lazy" />;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="empty"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.5 2.6 6.3 6.9.5-5.3 4.4 1.7 6.7L12 16.8l-5.9 3.6 1.7-6.7-5.3-4.4 6.9-.5Z" /></svg><b>{title}</b>{children}</div>;
}

const STATUS: Record<Fixture["status"], string | null> = { scheduled: null, live: "Live", final: "Full time", postponed: "Postponed", cancelled: "Cancelled", abandoned: "Abandoned" };
export const fmtDay = (d: string, weekday: "short" | "long" = "short") => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { weekday, day: "numeric", month: weekday === "long" ? "long" : "short", timeZone: "UTC" });

export function StatusTag({ status }: { status: Fixture["status"] }) {
  const s = STATUS[status];
  return s ? <span className={`tag tag-${status}`}>{s}</span> : null;
}

/** One match as a scoreboard row. Used in every fixture list on the public site. */
export function MatchRow({ f, showDate = true }: { f: Fixture; showDate?: boolean }) {
  const scored = f.homeScore !== undefined && f.awayScore !== undefined && f.status !== "scheduled";
  return <Link className={`mr is-${f.status}`} href={`/fixtures/${f.id}`}>
    <span className="mr-when">{showDate && <b>{fmtDay(f.date)}</b>}<span>{f.time}</span></span>
    <span className="mr-team mr-home"><span>{f.home}</span><Kit county={f.home} size={34} /></span>
    <span className="mr-mid">{scored ? <><b>{f.homeScore}</b><i>–</i><b>{f.awayScore}</b></> : <small>vs</small>}</span>
    <span className="mr-team mr-away"><Kit county={f.away} size={34} /><span>{f.away}</span></span>
    <span className="mr-meta"><span className={`sport sport-${f.sport.toLowerCase()}`}>{f.sport}</span><StatusTag status={f.status} /><span className="mr-venue">{f.city}</span></span>
  </Link>;
}

/** Fixtures grouped under a date heading. */
export function MatchList({ fixtures }: { fixtures: Fixture[] }) {
  const days = [...new Set(fixtures.map((f) => f.date))];
  return <div className="ml">{days.map((d) => <section key={d} className="ml-day">
    <h3>{fmtDay(d, "long")}</h3>
    <div className="ml-rows">{fixtures.filter((f) => f.date === d).map((f) => <MatchRow key={f.id} f={f} showDate={false} />)}</div>
  </section>)}</div>;
}
