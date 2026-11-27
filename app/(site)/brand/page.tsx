/* eslint-disable @next/next/no-img-element */
import { Logo } from "@/components/logo";

export const metadata = { title: "Official logo | National County Sports Meet", description: "The official logo of the National County Sports Meet." };

export default function BrandPage() {
  return <div className="bd">
    <section className="bd-hero">
      <div className="bd-hero-in">
        <div className="bd-hero-logo"><img src="/brand/official-logo.png" alt="National County Sports Meet logo" width={300} style={{ borderRadius: 18, display: "block" }} /></div>
        <div className="bd-hero-copy">
          <span className="bd-kicker">Official logo</span>
          <h1>15 Counties. 1 Nation. 1 Flame.</h1>
          <p>A flame in the colours of the counties rises around Liberia, crowned by the lone star and grounded on the running track: <em>one national flame shared by every county.</em></p>
        </div>
      </div>
    </section>
    <section className="bd-sec">
      <h2>Lock-ups</h2>
      <div className="bd-grid2">
        <figure className="bd-tile"><Logo size={72} /><figcaption>Horizontal · website header</figcaption></figure>
        <figure className="bd-tile bd-dark"><Logo size={72} onDark /><figcaption>Horizontal · on dark</figcaption></figure>
      </div>
    </section>
    <section className="bd-sec">
      <h2>Download</h2>
      <div className="bd-dl">
        <a href="/brand/official-logo.png" download>Full logo (PNG)<span>↓</span></a>
        <a href="/brand/official-emblem.png" download>Emblem only (PNG)<span>↓</span></a>
      </div>
    </section>
  </div>;
}
