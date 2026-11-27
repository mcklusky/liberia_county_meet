import type { Ad } from "@/lib/ads";

const Note = () => <svg className="ad-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /></svg>;
const Brief = () => <svg className="ad-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" /></svg>;

/** One ad space. Shows the advertiser's artwork when set in lib/ads.ts, otherwise an "advertise here" placeholder. */
export function AdBanner({ ad, className = "" }: { ad: Ad; className?: string }) {
  const body = ad.image
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={ad.image} alt={ad.alt ?? ad.title} />
    : <span className="ad-ph">{ad.kind === "music" ? <Note /> : <Brief />}<span><b>{ad.title}</b><span>{ad.text}</span></span></span>;
  return <aside className={`ad ad-${ad.kind} ${className}`} aria-label={ad.kind === "music" ? "Music and events advertisement" : "Advertisement"}>
    <small className="ad-label">{ad.kind === "music" ? "Music & events" : "Advertisement"}</small>
    {ad.href ? <a href={ad.href} target="_blank" rel="noopener sponsored">{body}</a> : body}
  </aside>;
}
