/** Full lock-up: official emblem + wordmark. `horizontal` for headers; `stacked` for posters and social. */
export function Logo({ layout = "horizontal", onDark = false, size = 40, className }: { layout?: "horizontal" | "stacked"; onDark?: boolean; size?: number; className?: string }) {
  const h = layout === "stacked" ? Math.round(size * 1.9) : Math.round(size * 1.15);
  return <span className={`lg lg-${layout}${onDark ? " lg-dark" : ""}${className ? ` ${className}` : ""}`} style={{ ["--lg" as string]: `${size}px` }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="lg-emblem" src="/brand/official-emblem.png" alt="" width={Math.round(h * 318 / 420)} height={h} />
    <span className="lg-word">
      <span className="lg-top">National County</span>
      <span className="lg-main">Sports Meet</span>
    </span>
  </span>;
}
