import { FixtureBrowser } from "@/components/fixture-browser";
import { PageHead } from "@/components/site/ui";
import { getFixtures } from "@/lib/data";
import { season } from "@/lib/site-data";

export const metadata = { title: "Matches | National County Sports Meet" };

export default async function FixturesPage() {
  const fixtures = await getFixtures();
  return <>
    <PageHead title="Matches" lead="Every published fixture for the 2026/27 meet. Filter by sport or group, or search for your county." />
    <div className="wrap pg"><FixtureBrowser fixtures={fixtures} /><p className="note">{season.notice}</p></div>
  </>;
}
