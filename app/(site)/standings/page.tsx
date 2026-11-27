import { StandingsBrowser } from "@/components/standings-browser";
import { getStandings } from "@/lib/data";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";

export const metadata = { title: "Standings | Liberia County Meet" };

export default async function StandingsPage() {
  const tables = await getStandings("football");
  return <section className="page-wrap"><div className="eyebrow">2026 / 27 · GROUP STAGE · MEN&apos;S FOOTBALL</div><h1 className="page-title">The table & <em>stats.</em></h1><p className="intro-copy">Standings update automatically as results are approved by the competition officials.</p><StandingsBrowser tables={tables} /><p className="notice">Tie-breaks: points, then goal difference, then goals scored, subject to the official competition regulations.</p><AdBanner ad={ads.standings} className="ad-inline" /></section>;
}
