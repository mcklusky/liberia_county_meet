import { Empty, MatchList, PageHead } from "@/components/site/ui";
import { getFixtures } from "@/lib/data";

export const metadata = { title: "Results | National County Sports Meet" };

// Approved results now come from the database (the old page read a browser-only demo store).
export default async function ResultsPage() {
  const finals = (await getFixtures()).filter((f) => f.status === "final" && f.homeScore !== undefined).reverse();
  return <>
    <PageHead title="Results" lead="Final scores appear once an official submits the match sheet and a reviewer approves it." />
    <div className="wrap pg">{finals.length ? <MatchList fixtures={finals} /> : <Empty title="No results yet for 2026/27"><p>The meet opens on 5 December. Approved results also update the group tables.</p></Empty>}</div>
  </>;
}
