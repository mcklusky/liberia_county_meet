import { useId } from "react";

type Pattern = "plain" | "hoops" | "stripes" | "sash" | "half";
type KitSpec = { body: string; trim: string; pattern: Pattern };

// Illustrative county kits, coloured from each county flag. Not official team strips.
const KITS: Record<string, KitSpec> = {
  grandgedeh: { body: "#0f6b3a", trim: "#ffffff", pattern: "sash" },
  nimba: { body: "#c8102e", trim: "#13296b", pattern: "half" },
  rivergee: { body: "#1b6b2f", trim: "#13296b", pattern: "hoops" },
  gbarpolu: { body: "#f5c400", trim: "#2f7d32", pattern: "plain" },
  bong: { body: "#f39a1e", trim: "#e3346f", pattern: "hoops" },
  maryland: { body: "#f2c300", trim: "#2a8a3e", pattern: "stripes" },
  rivercess: { body: "#102a6b", trim: "#f2c300", pattern: "sash" },
  grandcapemount: { body: "#1d7a3c", trim: "#ffffff", pattern: "stripes" },
  lofa: { body: "#0b6b2e", trim: "#ffffff", pattern: "plain" },
  grandbassa: { body: "#13296b", trim: "#c8102e", pattern: "stripes" },
  sinoe: { body: "#ffffff", trim: "#1f8a3c", pattern: "sash" },
  montserrado: { body: "#1d4fb8", trim: "#ffffff", pattern: "plain" },
  grandkru: { body: "#f2c300", trim: "#1f7a3a", pattern: "half" },
  bomi: { body: "#7b3f8f", trim: "#ffffff", pattern: "plain" },
  margibi: { body: "#1f7a3a", trim: "#c8102e", pattern: "sash" },
};
const FALLBACK: KitSpec = { body: "#13296b", trim: "#ffffff", pattern: "plain" };

export const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z]/g, "");

function inkOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const lum = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255);
  return lum > 150 ? "#0b1430" : "#ffffff";
}

const SHIRT = "M21 6 27 3.5Q32 8 37 3.5L43 6 58 14.5 52.5 26.5 46 23.5V60H18V23.5L11.5 26.5 6 14.5Z";

/** A county shirt drawn in its flag colours. `number` prints a squad number on the chest. */
export function Kit({ county, size = 40, number, className }: { county: string; size?: number; number?: string | number; className?: string }) {
  const k = KITS[slugOf(county)] ?? FALLBACK;
  const id = useId().replace(/:/g, "");
  const pattern = {
    plain: <><path d="M6 14.5 21 6 18 23.5 11.5 26.5Z M58 14.5 43 6 46 23.5 52.5 26.5Z" fill={k.trim} /></>,
    hoops: <>{[16, 30, 44].map((y) => <rect key={y} x="0" y={y} width="64" height="7" fill={k.trim} />)}</>,
    stripes: <>{[22, 31, 40].map((x) => <rect key={x} x={x} y="0" width="4.5" height="64" fill={k.trim} />)}</>,
    sash: <path d="M14 8 26 4 54 60 40 60Z" fill={k.trim} />,
    half: <rect x="32" y="0" width="32" height="64" fill={k.trim} />,
  }[k.pattern];
  return <svg className={className} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`${county} kit`}>
    <defs><clipPath id={id}><path d={SHIRT} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <rect width="64" height="64" fill={k.body} />
      {pattern}
      <path d="M26 3.5Q32 10 38 3.5" fill="none" stroke={k.pattern === "half" ? "#ffffff" : k.trim} strokeWidth="3" />
    </g>
    <path d={SHIRT} fill="none" stroke="#0b143033" strokeWidth="1" />
    {number !== undefined && <text x="32" y="44" textAnchor="middle" fontSize="19" fontWeight="800" fill={inkOn(k.pattern === "half" ? k.body : k.body)} stroke={k.body} strokeWidth="0.6" paintOrder="stroke" style={{ fontVariationSettings: '"wdth" 75' }}>{number}</text>}
  </svg>;
}
