import Link from "next/link";
import { PageHead } from "@/components/site/ui";
import { groupHosts, season } from "@/lib/site-data";

export const metadata = { title: "Competition | National County Sports Meet" };

export default function CompetitionsPage() {
  return <>
    <PageHead title="The 2026/27 meet" lead={`Opens ${season.opens}. Organised by the ${season.organizer}.`} />
    <div className="wrap pg">
      <div className="comp">
        <section className="panel"><h2>Format</h2><p>{season.format}</p><p>{season.points}</p><Link className="btn btn-red" href="/fixtures">See the matches</Link></section>
        <section className="panel"><h2>Group hosts</h2><dl className="facts">{Object.entries(groupHosts).map(([g, h]) => <div key={g} className="facts-row"><dt>Group {g}</dt><dd>{h}</dd></div>)}</dl></section>
      </div>
      <p className="note">The schedule is provisional. Details follow the organisers&apos; public site as of 27 November 2026.</p>
    </div>
  </>;
}
