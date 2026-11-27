import { Kit } from "@/components/site/kit";
import { PageHead } from "@/components/site/ui";

export const metadata = { title: "Players | National County Sports Meet" };

const awardees = [
  { award: "Most valuable player", name: "Josiah Cea", county: "Nimba" },
  { award: "Top scorer", name: "Josiah Cea", county: "Nimba" },
  { award: "Best goalkeeper", name: "Jimmy Dorbor", county: "Nimba" },
  { award: "Forward of the season", name: "Charles Freeman", county: "Bomi" },
  { award: "Forward of the season", name: "William Swaray", county: "Bong" },
];

export default function PlayersPage() {
  return <>
    <PageHead title="2025/26 football awards" lead="Last season's award winners, while the new competition gets ready to start." />
    <div className="wrap pg">
      <ol className="awards">{awardees.map((p, i) => <li key={`${p.award}-${i}`} className={i === 0 ? "aw aw-lead" : "aw"}>
        <Kit county={p.county} size={i === 0 ? 96 : 56} />
        <span><small>{p.award}</small><b>{p.name}</b><span>{p.county}</span></span>
      </li>)}</ol>
      <p className="note">From the official meet site. Public profiles only show published competition information.</p>
    </div>
  </>;
}
