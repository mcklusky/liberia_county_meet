import { FixtureBrowser } from "@/components/fixture-browser";
import { getFixtures } from "@/lib/data";
import { season } from "@/lib/site-data";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";

export const metadata = { title: "Fixtures | Liberia County Meet" };

export default async function FixturesPage() {
  const fixtures = await getFixtures();
  return <section className="page-wrap"><div className="eyebrow">2026 / 27 NATIONAL COUNTY SPORTS MEET</div><h1 className="page-title">The road to <em>glory.</em></h1><p className="intro-copy">Browse fixtures by sport, group, county or venue. Times shown as TBA have not been confirmed by the organisers.</p><FixtureBrowser fixtures={fixtures} /><p className="notice">{season.notice}</p><AdBanner ad={ads.fixtures} className="ad-inline" /></section>;
}
