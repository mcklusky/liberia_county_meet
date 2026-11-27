/** Sponsor slot. Shows an "advertise here" placeholder until a real sponsor's artwork is passed in. */
export function AdBanner({ image, href, alt, className = "" }: { image?: string; href?: string; alt?: string; className?: string }) {
  const body = image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={image} alt={alt ?? "Sponsor"} />
    : <span className="ad-ph">
      <b>Your brand in front of all 15 counties</b>
      <span>Sponsor the 2026/27 National County Sports Meet. Banner space on every page.</span>
    </span>;
  return <aside className={`ad ${className}`} aria-label="Advertisement">
    <small className="ad-label">Advertisement</small>
    {href ? <a href={href} target="_blank" rel="noopener sponsored">{body}</a> : body}
  </aside>;
}
