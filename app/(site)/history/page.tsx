import { Kit } from "@/components/site/kit";
import { Flag, PageHead, SectionHead } from "@/components/site/ui";
import { champions, footballTitles, partners } from "@/lib/site-data";

export const metadata = { title: "History | National County Sports Meet" };

export default function HistoryPage() {
  const most = footballTitles[0][1];
  return <>
    <PageHead title="Since 1956" lead="Maryland won the first National County Sports Meet in 1956. Seventy years on, the Ministry of Youth and Sports still brings every county to one stage." />
    <div className="wrap pg">
      <figure className="hist-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/history/ats-stadium-1954.jpg" alt="Crowds and dignitaries at the Antoinette Tubman Stadium in Monrovia, 1954, with the Liberian flag flying over the stand." width={600} height={396} loading="lazy" />
        <figcaption>The Antoinette Tubman Stadium in Monrovia, 1954. Photo: Liberian Embassy in Washington, public domain, via Wikimedia Commons.</figcaption>
      </figure>

      <section className="blk"><SectionHead title="Recent champions" />
        <ol className="seasons">{champions.map((c) => <li key={c.season} className="season">
          <h3>{c.season}</h3>
          <div className="season-wins">
            {([["Football", c.football, c.footballRunnerUp], ["Kickball", c.kickball, c.kickballRunnerUp], ["Basketball", c.basketball, c.basketballRunnerUp]] as [string, string | undefined, string | undefined][]).map(([sport, w, r]) =>
              <div key={sport} className={w ? "win" : "win win-none"}>
                {w ? <Kit county={w} size={44} /> : <span className="win-blank" aria-hidden="true" />}
                <span><small>{sport}</small><b>{w ?? "Not recorded"}</b>{r && <em>Runner-up: {r}</em>}</span>
              </div>)}
          </div>
        </li>)}</ol>
      </section>

      <section className="blk"><SectionHead title="Football titles, all time" />
        <ol className="bars">{footballTitles.map(([county, n]) => <li key={county}>
          <span className="bars-name"><Flag name={county} size={22} />{county}</span>
          <span className="bars-track"><span className="bars-fill" style={{ width: `${(n / most) * 100}%` }} /></span>
          <b>{n}</b>
        </li>)}</ol>
      </section>

      <section className="blk"><SectionHead title="Partners" />
        <ul className="partners">{partners.map((p) => <li key={p}>{p}</li>)}</ul>
      </section>
    </div>
  </>;
}
