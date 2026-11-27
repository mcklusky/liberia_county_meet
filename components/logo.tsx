/**
 * "One Heartbeat" — Liberia National Counties Meet identity (concept for the logo challenge).
 *  - Lone star from Liberia's flag at the centre
 *  - 15 dots in a ring: the 15 counties, equal and gathered around one star
 *  - Heartbeat rising into the star: "15 counties. One heartbeat." — sport, energy, life
 * Drawn on a 64×64 grid. Below 28px the dots are dropped and the star/pulse enlarged so it stays legible.
 */

export const BRAND = { navy: "#0b2a52", red: "#e0263a", white: "#ffffff", ink: "#0f1c2e", deep: "#061a33" };

export const STAR = "M32,12.6L35.28,22.69L45.89,22.69L37.3,28.92L40.58,39.01L32,32.78L23.42,39.01L26.7,28.92L18.11,22.69L28.72,22.69Z";
export const PULSE = "M15,45H25L27.6,49L32,36L36,51L38.6,45H49";
// 15 dots on r=27.2, starting at 12 o'clock, every 24°.
export const DOTS: [number, number][] = [[32, 4.8], [43.06, 7.15], [52.21, 13.8], [57.87, 23.59], [59.05, 34.84], [55.56, 45.6], [47.99, 54.01], [37.66, 58.61], [26.34, 58.61], [16.01, 54.01], [8.44, 45.6], [4.95, 34.84], [6.13, 23.59], [11.79, 13.8], [20.94, 7.15]];

export type LogoTone = "primary" | "inverse" | "mono-dark" | "mono-light";
const TONES: Record<LogoTone, { disc: string; fg: string; pulse: string }> = {
  primary: { disc: BRAND.navy, fg: BRAND.white, pulse: BRAND.red },
  inverse: { disc: BRAND.white, fg: BRAND.navy, pulse: BRAND.red },
  "mono-dark": { disc: BRAND.ink, fg: BRAND.white, pulse: BRAND.white },
  "mono-light": { disc: BRAND.white, fg: BRAND.ink, pulse: BRAND.ink },
};

/** Raw SVG markup — used for downloadable files and the favicon so every copy is identical. */
export function logoSvg(tone: LogoTone = "primary", size = 512, simplified = false) {
  const c = TONES[tone];
  const dots = simplified ? "" : DOTS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.85" fill="${c.fg}"/>`).join("");
  const g = simplified ? ` transform="translate(32 31) scale(1.22) translate(-32 -31)"` : "";
  const edge = tone === "mono-light" ? ` stroke="${c.fg}" stroke-width="1.4"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64"><title>Liberia National Counties Meet</title><circle cx="32" cy="32" r="${tone === "mono-light" ? 31.3 : 32}" fill="${c.disc}"${edge}/>${dots}<g${g}><path d="${STAR}" fill="${c.fg}"/><path d="${PULSE}" fill="none" stroke="${c.pulse}" stroke-width="${simplified ? 3.6 : 2.8}" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
}

/** The symbol on its own. */
export function LogoMark({ size = 40, tone = "primary", title = "Liberia National Counties Meet", className }: { size?: number; tone?: LogoTone; title?: string; className?: string }) {
  const c = TONES[tone];
  const simplified = size < 28;
  return <svg className={className} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={title}>
    <title>{title}</title>
    <circle cx="32" cy="32" r={tone === "mono-light" ? 31.3 : 32} fill={c.disc} stroke={tone === "mono-light" ? c.fg : undefined} strokeWidth={tone === "mono-light" ? 1.4 : undefined} />
    {!simplified && DOTS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.85" fill={c.fg} />)}
    <g transform={simplified ? "translate(32 31) scale(1.22) translate(-32 -31)" : undefined}>
      <path d={STAR} fill={c.fg} />
      <path d={PULSE} fill="none" stroke={c.pulse} strokeWidth={simplified ? 3.6 : 2.8} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>;
}

/** Full lock-up: symbol + wordmark. `horizontal` for headers; `stacked` for posters, social and the presentation. */
export function Logo({ layout = "horizontal", onDark = false, size = 40, className }: { layout?: "horizontal" | "stacked"; onDark?: boolean; size?: number; className?: string }) {
  const h = layout === "stacked" ? Math.round(size * 1.9) : Math.round(size * 1.15);
  return <span className={`lg lg-${layout}${onDark ? " lg-dark" : ""}${className ? ` ${className}` : ""}`} style={{ ["--lg" as string]: `${size}px` }}>
    {/* Official emblem (logo challenge winner). */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="lg-emblem" src="/brand/official-emblem.png" alt="" width={Math.round(h * 318 / 420)} height={h} />
    <span className="lg-word">
      <span className="lg-top">National County</span>
      <span className="lg-main">Sports Meet</span>
    </span>
  </span>;
}
