import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHead } from "@/components/site/ui";
import { news } from "@/lib/site-data";

export function generateStaticParams() { return news.map((n) => ({ slug: n.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = news.find((x) => x.slug === slug);
  return { title: n ? `${n.title} | National County Sports Meet` : "News", description: n?.summary };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = news.find((x) => x.slug === slug);
  if (!n) notFound();
  const more = news.filter((x) => x.slug !== slug).slice(0, 3);
  return <div className="wrap pg">
    <article className="art">
      <p className="art-meta"><Link href="/news">News</Link><span>{n.category}</span><time>{n.date}</time></p>
      <h1>{n.title}</h1>
      <p className="art-lead">{n.summary}</p>
      {n.body.map((para, i) => <p key={i}>{para}</p>)}
    </article>
    <section className="blk"><SectionHead title="More news" link={["All news", "/news"]} />
      <div className="news news-3">{more.map((m) => <Link key={m.slug} href={`/news/${m.slug}`} className="story"><span className="story-cat">{m.category}</span><b>{m.title}</b><time>{m.date}</time></Link>)}</div>
    </section>
  </div>;
}
