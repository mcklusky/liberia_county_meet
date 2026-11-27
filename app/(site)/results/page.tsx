import { FixtureCard } from "@/components/fixture-card";
import { getFixtures } from "@/lib/data";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";

export const metadata = { title: "Results | National County Sports Meet" };

// Approved results come from the database (the first version read a browser-only demo store).
export default async function ResultsPage() {
  const finals = (await getFixtures()).filter((f) => f.status === "final" && f.homeScore !== undefined).reverse();
  return <section className="page-wrap"><div className="eyebrow">APPROVED RESULTS</div><h1 className="page-title">Every score, <em>verified.</em></h1><p className="intro-copy">Final results appear here after an official submits a match sheet and a reviewer approves it.</p>
    {finals.length ? <div className="fixture-grid">{finals.map((f) => <FixtureCard key={f.id} fixture={f} />)}</div>
      : <div className="empty-state"><b>No results published for 2026/27 yet.</b><p>The meet opens December 5. Approved results update standings and the public record.</p></div>}
  <AdBanner ad={ads.results} className="ad-inline" /></section>;
}
