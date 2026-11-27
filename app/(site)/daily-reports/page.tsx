import Link from "next/link";

export const metadata = { title: "Daily reports | Liberia County Meet" };

export default function DailyReportsPage() {
  return <section className="page-wrap"><div className="eyebrow">ORGANISER UPDATES</div><h1 className="page-title">Daily <em>reports.</em></h1><p className="intro-copy">Matchday reports from the Ministry of Youth and Sports will appear here once the meet opens on December 5.</p>
    <div className="empty-state"><b>No daily reports yet.</b><p>For schedule changes and announcements, see the latest news.</p><Link className="plain-link" href="/news">Read the latest news →</Link></div>
  </section>;
}
