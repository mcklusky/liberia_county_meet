import Link from "next/link";
import { Empty, PageHead } from "@/components/site/ui";

export const metadata = { title: "Daily reports | National County Sports Meet" };

export default function DailyReportsPage() {
  return <>
    <PageHead title="Daily reports" lead="Matchday reports from the Ministry of Youth and Sports, published each evening once the meet opens on 5 December." />
    <div className="wrap pg"><Empty title="The first report arrives on 5 December"><p>Until then, schedule changes and announcements are in the news.</p><Link className="btn btn-line-dark" href="/news">Read the news</Link></Empty></div>
  </>;
}
