import { CountyMark } from "@/components/fixture-card";
import { medalSeasons, medalTable } from "@/lib/medals";

/** Counties ranked by titles (gold) then runner-up finishes (silver), all sports. */
export function MedalTable({ limit }: { limit?: number }) {
  const rows = medalTable().slice(0, limit);
  return <div className="medals">
    <table>
      <caption className="visually-hidden">Medal table, {medalSeasons()}</caption>
      <thead><tr><th scope="col">Rank</th><th scope="col">County</th><th scope="col"><span className="medal medal-gold" aria-hidden="true" />Gold</th><th scope="col"><span className="medal medal-silver" aria-hidden="true" />Silver</th><th scope="col">Total</th></tr></thead>
      <tbody>{rows.map((r, i) => <tr key={r.county}>
        <td><span className={`rank${i < 3 ? ` rank-${i + 1}` : ""}`}>{i + 1}</span></td>
        <td><CountyMark name={r.county} size="small" />{r.county}</td>
        <td>{r.gold}</td><td>{r.silver}</td><td><b>{r.gold + r.silver}</b></td>
      </tr>)}</tbody>
    </table>
    <p className="medals-note">Seasons {medalSeasons()}, football, kickball and basketball. Gold for a title, silver for runner-up.</p>
  </div>;
}
