import { AutoRefresh } from "@/components/auto-refresh";
import { HomeView } from "@/components/home-view";
import { getCounties, getFixtures, getStandings } from "@/lib/data";

export default async function HomePage() {
  const [fixtures, counties, tables] = await Promise.all([getFixtures(), getCounties(), getStandings("football")]);
  return <>{fixtures.some((f) => f.status === "live") && <AutoRefresh seconds={15} />}<HomeView fixtures={fixtures} counties={counties} tables={tables} /></>;
}
