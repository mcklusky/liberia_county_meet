import { CountyMark } from "@/components/fixture-card";
import { givingRace } from "@/lib/site-data";

export const metadata = { title: "Giving race | Liberia County Meet" };
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function GivingRacePage() {
  return <section className="page-wrap"><div className="eyebrow">MOST GENEROUS COUNTY</div><h1 className="page-title">Give for your <em>county.</em></h1><p className="intro-copy">Every gift moves your county up the table. The score combines money raised (70%) with the number of donors (30%), so broad support counts as much as big gifts.</p>
    <div className="giving-hero">
      <div><div className="eyebrow">RAISED SO FAR</div><b>{givingRace.usd}</b><span>including {givingRace.local}</span><p>{givingRace.supporters} supporters · reported {givingRace.reported}</p></div>
      <div className="giving-podium">{givingRace.leaders.map((e, i) => <div className="podium-row" key={e.county}><span className={`rank rank-${i + 1}`} aria-label={`Rank ${i + 1}`}>{i + 1}</span><CountyMark name={e.county} /><b>{e.county}</b><strong>{e.score} pts</strong></div>)}</div>
    </div>
    <div className="gv-grid">
      <div className="panel table-scroll"><div className="eyebrow">LEADERBOARD</div><table className="standings"><thead><tr><th>#</th><th>COUNTY</th><th>SCORE</th><th>RAISED</th><th>DONORS</th></tr></thead>
        <tbody>{givingRace.table.map(([county, score, raised, donors], i) => <tr key={county}><td>{i + 1}</td><td><CountyMark name={county} size="small" />{county}</td><td><b>{score}</b></td><td>{usd(raised)}</td><td>{donors}</td></tr>)}</tbody></table></div>
      <div className="gv-side">
        <div className="panel"><div className="eyebrow">HOW TO GIVE</div><ul className="gv-list">{givingRace.howToGive.map((h) => <li key={h}>{h}</li>)}</ul><p className="muted-note">Choose your county, then give in USD or LRD. Online card giving opens when the organisers confirm it.</p></div>
        <div className="panel"><div className="eyebrow">RECORDS</div><ul className="gv-list">{givingRace.records.map(([k, v]) => <li key={k}><b>{k}</b> {v}</li>)}</ul></div>
      </div>
    </div>
    <p className="notice">Funds are held by the fundraising platform and released after Ministry of Youth and Sports approval. The winning county receives a trophy and prize money for a youth sports project.</p>
  </section>;
}
