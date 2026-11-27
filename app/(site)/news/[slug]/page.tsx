import Link from "next/link";
import { notFound } from "next/navigation";
import { news } from "@/lib/site-data";

export function generateStaticParams() { return news.map((n) => ({ slug: n.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = news.find((x) => x.slug === slug);
  return { title: n ? `${n.title} | Liberia County Meet` : "News", description: n?.summary };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = news.find((x) => x.slug === slug);
  if (!n) notFound();
  const more = news.filter((x) => x.slug !== slug).slice(0, 3);
  return <section className="page-wrap"><div className="eyebrow">{n.category.toUpperCase()} · {n.date.toUpperCase()}</div><h1 className="page-title nw-title">{n.title}</h1><p className="intro-copy">{n.summary}</p>
    <article className="panel nw-body">{n.body.map((para, i) => <p key={i}>{para}</p>)}</article>
    <div className="section-heading"><h2 className="section-title">More news</h2><Link className="plain-link" href="/news">All news →</Link></div>
    <div className="h-news">{more.map((m) => <Link key={m.slug} href={`/news/${m.slug}`} className="h-story"><span className="h-tag">{m.category}</span><b>{m.title}</b><time>{m.date}</time></Link>)}</div>
  </section>;
}
