/** Games-style sport pictograms: a single figure in motion, drawn as round-capped strokes. */
const figures: Record<string, React.ReactNode> = {
  Football: <>
    <circle cx="29" cy="8" r="4.2" fill="currentColor" stroke="none" />
    <path d="M27.5 14 22 26M26.5 16l8 4.5M26.5 16l-7.5-2.5M22 26l6.5 8.5-1.5 9M22 26l-7 6-5-1.5" />
    <circle cx="8.5" cy="39" r="3.6" fill="currentColor" stroke="none" />
  </>,
  Basketball: <>
    <circle cx="23" cy="10" r="4.2" fill="currentColor" stroke="none" />
    <path d="M23 15.5v12M23 17.5l7-9M23 17.5l-6.5-5.5M23 27.5l-5 8.5 1 8M23 27.5l5.5 8 2.5 7.5" />
    <circle cx="33.5" cy="5.5" r="3.8" fill="currentColor" stroke="none" />
  </>,
  Kickball: <>
    <circle cx="20" cy="8" r="4.2" fill="currentColor" stroke="none" />
    <path d="M21 14l4 12M23 16.5l-8 3M23 16.5l8.5-1.5M25 26l-7 7.5-4 9M25 26l8.5 4.5 5-3" />
    <circle cx="40.5" cy="37" r="5" fill="currentColor" stroke="none" />
  </>,
};

export function Pictogram({ sport, className = "" }: { sport: string; className?: string }) {
  return <svg className={`picto ${className}`} viewBox="0 0 48 48" role="img" aria-label={`${sport} pictogram`} fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">{figures[sport]}</svg>;
}
