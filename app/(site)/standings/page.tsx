import { StandingsBrowser } from "@/components/standings-browser";
import { PageHead } from "@/components/site/ui";
import { getStandings } from "@/lib/data";

export const metadata = { title: "Tables | National County Sports Meet" };

export default async function StandingsPage() {
  const tables = await getStandings("football");
  return <>
    <PageHead title="Group tables" lead="Men's football. Tables update as officials approve each result." />
    <div className="wrap pg"><StandingsBrowser tables={tables} /><p className="note">Ties are split on goal difference, then goals scored.</p></div>
  </>;
}
