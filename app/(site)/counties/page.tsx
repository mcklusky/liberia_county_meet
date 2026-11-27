import Link from "next/link";
import { CountyMark } from "@/components/fixture-card";
import { getCounties } from "@/lib/data";

export const metadata = { title: "Counties | Liberia County Meet" };

export default async function CountiesPage() {
  const counties = await getCounties();
  return <section className="page-wrap"><div className="eyebrow">15 COUNTIES · 4 GROUPS · 3 SPORTS</div><h1 className="page-title">Fifteen counties.<br /><em>One heartbeat.</em></h1><p className="intro-copy">Choose a county to follow its group, upcoming fixtures and competition information.</p>
    {["A", "B", "C", "D"].map((g) => <section className="county-group" key={g}><div className="section-heading"><h2 className="section-title">Group {g}</h2></div><div className="county-grid">{counties.filter((c) => c.group === g).map((c) => <Link className="county-card" href={`/counties/${c.slug}`} key={c.slug}><CountyMark name={c.name} /><span>{c.name}</span><small>Group {c.group}</small></Link>)}</div></section>)}
  </section>;
}
