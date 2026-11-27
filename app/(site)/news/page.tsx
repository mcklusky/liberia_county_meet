import Link from "next/link";
import { news } from "@/lib/site-data";
import { AdBanner } from "@/components/site/ad-banner";
import { ads } from "@/lib/ads";

export const metadata = { title: "News | Liberia County Meet" };

export default function NewsPage() {
  const [lead, ...rest] = news;
  return <section className="page-wrap"><div className="eyebrow">OFF THE PITCH</div><h1 className="page-title">News & <em>announcements.</em></h1><p className="intro-copy">Stories, schedule changes and updates from the 2026/27 County Meet.</p>
    <div className="h-news nw-grid">
      <Link href={`/news/${lead.slug}`} className="h-story h-story-lead"><span className="h-tag">{lead.category}</span><b>{lead.title}</b><p className="nw-sum">{lead.summary}</p><time>{lead.date}</time></Link>
      {rest.map((n) => <Link key={n.slug} href={`/news/${n.slug}`} className="h-story"><span className="h-tag">{n.category}</span><b>{n.title}</b><p className="nw-sum">{n.summary}</p><time>{n.date}</time></Link>)}
    </div>
  <AdBanner ad={ads.news} className="ad-inline" /></section>;
}
