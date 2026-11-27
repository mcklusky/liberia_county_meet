import Link from "next/link";
import { PageHead } from "@/components/site/ui";
import { season } from "@/lib/site-data";

export const metadata = { title: "Sports | National County Sports Meet" };

const art: Record<string, React.ReactNode> = {
  Football: <><circle cx="40" cy="40" r="30" /><path d="m40 22 12 9-4.5 14h-15L28 31Z" fill="currentColor" /><path d="m40 22V10M52 31l11-4M47.5 45l7 10M32.5 45l-7 10M28 31l-11-4" /></>,
  Basketball: <><circle cx="40" cy="40" r="30" /><path d="M10 40h60M40 10v60M19 19c9 9 9 33 0 42M61 19c-9 9-9 33 0 42" /></>,
  Kickball: <><circle cx="40" cy="40" r="30" /><path d="M14 30c18 6 34 6 52 0M14 50c18-6 34-6 52 0" /></>,
};

export default function SportsPage() {
  return <>
    <PageHead title="Sports" lead="Three sports, each with its own county tournament." />
    <div className="wrap pg">
      <div className="sports">{season.sports.map((s) => <article className={`sp sp-${s.name.toLowerCase()}`} key={s.name}>
        <svg viewBox="0 0 80 80" aria-hidden="true">{art[s.name]}</svg>
        <h2>{s.name}</h2>
        <p className="sp-cat">{s.category}</p>
        <p>{s.note}</p>
        <Link className="btn btn-line-dark" href="/fixtures">{s.name} matches</Link>
      </article>)}</div>
      <section className="panel rules"><h2>How the meet works</h2><p>{season.format}</p><p>{season.points}</p></section>
    </div>
  </>;
}
