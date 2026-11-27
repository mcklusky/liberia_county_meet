import Link from "next/link";
import { PageHead } from "@/components/site/ui";
import { news } from "@/lib/site-data";

export const metadata = { title: "News | National County Sports Meet" };

export default function NewsPage() {
  return <>
    <PageHead title="News" lead="Stories, schedule changes and announcements from the meet." />
    <div className="wrap pg"><div className="news">{news.map((n, i) => <Link key={n.slug} href={`/news/${n.slug}`} className={`story${i === 0 ? " story-lead" : ""}`}>
      <span className="story-cat">{n.category}</span><b>{n.title}</b><p>{n.summary}</p><time>{n.date}</time>
    </Link>)}</div></div>
  </>;
}
