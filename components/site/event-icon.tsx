/** Match timeline icons as SVG (no emoji, so they look the same on every phone). */
export function EventIcon({ type }: { type: string }) {
  const icon: Record<string, React.ReactNode> = {
    kickoff: <path d="M8 5v14l11-7Z" fill="currentColor" />,
    goal: <><circle cx="12" cy="12" r="8.5" /><path d="m12 7.5 3.8 2.8-1.5 4.4H9.7l-1.5-4.4Z" fill="currentColor" /></>,
    yellow_card: <rect x="7" y="4" width="10" height="16" rx="1.5" fill="#f2c300" stroke="none" />,
    red_card: <rect x="7" y="4" width="10" height="16" rx="1.5" fill="#c8102e" stroke="none" />,
    substitution: <path d="M5 8h12l-3-3M19 16H7l3 3" />,
    full_time: <rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor" />,
  };
  return <svg className={`ev ev-${type}`} viewBox="0 0 24 24" aria-hidden="true">{icon[type] ?? <circle cx="12" cy="12" r="3" fill="currentColor" />}</svg>;
}
