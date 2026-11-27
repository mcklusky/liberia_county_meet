import { CountyMark } from "@/components/fixture-card";
import { champions, footballTitles, partners } from "@/lib/site-data";
import { MedalTable } from "@/components/site/medal-table";
import { Gallery } from "@/components/site/gallery";
import { photos } from "@/lib/gallery";

export const metadata = { title: "History | Liberia County Meet" };

export default function HistoryPage() {
  return <section className="page-wrap"><div className="eyebrow">SINCE 1956</div><h1 className="page-title">Sport, pride, <em>unity.</em></h1><p className="intro-copy">The National County Sports Meet has brought Liberia&apos;s counties together since 1956, when Maryland won the first title. It is organised by the Ministry of Youth and Sports.</p>
    <div className="section-heading"><h2 className="section-title">Recent champions</h2></div>
    <div className="panel table-scroll"><table className="standings hs-table"><thead><tr><th>SEASON</th><th>FOOTBALL</th><th>KICKBALL</th><th>BASKETBALL</th></tr></thead>
      <tbody>{champions.map((c) => <tr key={c.season}><td>{c.season}</td>
        {([[c.football, c.footballRunnerUp], [c.kickball, c.kickballRunnerUp], [c.basketball, c.basketballRunnerUp]] as [string | undefined, string | undefined][]).map(([w, r], i) => <td key={i}>{w ? <><CountyMark name={w} size="small" />{w}{r && <small className="hs-ru">runner-up {r}</small>}</> : <span className="muted-note">—</span>}</td>)}
      </tr>)}</tbody></table></div>
    <div className="section-heading"><h2 className="section-title">Football titles, all time</h2></div>
    <div className="hs-titles">{footballTitles.map(([county, n]) => <div key={county} className="panel"><CountyMark name={county} /><b>{county}</b><strong>{n}</strong></div>)}</div>
    <div className="section-heading" id="pictures"><h2 className="section-title">In pictures</h2></div>
    <Gallery photos={photos} />
    <div className="section-heading"><h2 className="section-title">Medal table</h2></div>
    <MedalTable />
    <div className="section-heading"><h2 className="section-title">Partners</h2></div>
    <div className="hs-partners">{partners.map((p) => <span key={p}>{p}</span>)}</div>
  </section>;
}
