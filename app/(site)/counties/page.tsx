import Link from "next/link";
import { Kit } from "@/components/site/kit";
import { Flag, PageHead } from "@/components/site/ui";
import { getCounties } from "@/lib/data";
import { groupHosts } from "@/lib/site-data";

export const metadata = { title: "Counties | National County Sports Meet" };

export default async function CountiesPage() {
  const counties = await getCounties();
  return <>
    <PageHead title="Counties" lead="Fifteen counties in four groups. Pick yours to see its matches, table position and squads." />
    <div className="wrap pg">
      <div className="groups">{["A", "B", "C", "D"].map((g) => <section className="grp" key={g}>
        <h2>Group {g}<span>Hosted in {groupHosts[g]}</span></h2>
        <div className="grp-list">{counties.filter((c) => c.group === g).map((c) => <Link className="cty" href={`/counties/${c.slug}`} key={c.slug}>
          <Kit county={c.name} size={72} /><span><b>{c.name}</b><span className="cty-flag"><Flag name={c.name} size={18} />County flag</span></span>
        </Link>)}</div>
      </section>)}</div>
      <p className="note">Kits are illustrations in each county&apos;s flag colours, not official team strips.</p>
    </div>
  </>;
}
