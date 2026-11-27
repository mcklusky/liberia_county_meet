import { Flag, PageHead } from "@/components/site/ui";
import { givingRace } from "@/lib/site-data";

export const metadata = { title: "Giving race | National County Sports Meet" };
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function GivingRacePage() {
  const top = givingRace.table[0][1];
  return <>
    <PageHead title="Most generous county" lead="Every gift moves your county up the table. The score weighs money raised at 70% and number of donors at 30%, so wide support counts as much as big gifts." />
    <div className="wrap pg">
      <div className="gv-top">
        <div className="gv-total"><span>Raised so far</span><strong>{givingRace.usd}</strong><p>plus {givingRace.local} from {givingRace.supporters} supporters. Reported {givingRace.reported}.</p></div>
        <ol className="podium">{givingRace.leaders.map((e, i) => <li key={e.county} className={`pd pd-${i + 1}`}><Flag name={e.county} size={44} /><b>{e.county}</b><span>{e.score} points</span><span className="pd-step">{i + 1}</span></li>)}</ol>
      </div>
      <div className="gv-grid">
        <div className="tbl-wrap">
          <table className="tbl tbl-give">
            <caption className="sr">Giving race leaderboard</caption>
            <thead><tr><th scope="col" className="c-pos">#</th><th scope="col" className="c-team">County</th><th scope="col" className="c-bar">Score</th><th scope="col">Raised</th><th scope="col">Donors</th></tr></thead>
            <tbody>{givingRace.table.map(([county, score, raised, donors], i) => <tr key={county}>
              <td className="c-pos">{i + 1}</td><td className="c-team"><span className="team"><Flag name={county} size={22} />{county}</span></td>
              <td className="c-bar"><span className="bar"><span style={{ width: `${(score / top) * 100}%` }} /></span><b>{score}</b></td><td>{usd(raised)}</td><td>{donors}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="gv-side">
          <section className="panel"><h2>How to give</h2><ul className="ticks">{givingRace.howToGive.map((h) => <li key={h}>{h}</li>)}</ul><p className="note">Choose your county, then give in USD or LRD. Online card giving opens once the organisers confirm it.</p></section>
          <section className="panel"><h2>Records</h2><dl className="facts">{givingRace.records.map(([k, v]) => <div key={k} className="facts-row"><dt>{k}</dt><dd>{v.replace(" · ", ", ")}</dd></div>)}</dl></section>
        </div>
      </div>
      <p className="note">The fundraising platform holds the money until the Ministry of Youth and Sports approves its release. The winning county receives a trophy and prize money for a youth sports project.</p>
    </div>
  </>;
}
