/* eslint-disable @next/next/no-img-element */
import { PageHead } from "@/components/site/ui";

export const metadata = { title: "Official logo | National County Sports Meet", description: "The official logo of the National County Sports Meet." };

const colours = [["Canton blue", "#13296B"], ["Flag red", "#C8102E"], ["White", "#FFFFFF"], ["Trophy gold", "#FFC23D"]];

export default function BrandPage() {
  return <>
    <PageHead title="15 counties, 1 nation, 1 flame" lead="The official logo: a flame in the counties' colours rising around Liberia, crowned by the lone star and grounded on the running track." />
    <div className="wrap pg">
      <div className="brand-grid">
        <figure className="brand-logo"><img src="/brand/official-logo.png" alt="National County Sports Meet logo" width={360} /></figure>
        <div className="brand-side">
          <section className="panel"><h2>Download</h2>
            <ul className="dl">
              <li><a href="/brand/official-logo.png" download>Full logo<span>PNG</span></a></li>
              <li><a href="/brand/official-emblem.png" download>Emblem only<span>PNG</span></a></li>
            </ul>
          </section>
          <section className="panel"><h2>Site colours</h2>
            <ul className="swatches">{colours.map(([n, hex]) => <li key={hex}><span style={{ background: hex }} /><b>{n}</b><code>{hex}</code></li>)}</ul>
          </section>
        </div>
      </div>
    </div>
  </>;
}
