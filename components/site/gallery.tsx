"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/gallery";

/** Photo grid; tapping a photo opens it full screen. Arrow keys / buttons step through, Esc closes. */
export function Gallery({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const show = (i: number) => { setOpen(i); dialog.current?.showModal(); };
  const step = (d: number) => setOpen((i) => (i === null ? null : (i + d + photos.length) % photos.length));

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (open === null) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const cur = open === null ? null : photos[open];
  return <>
    <div className="gal">{photos.map((ph, i) => <button key={ph.src} type="button" className={`gal-item gal-${i}`} onClick={() => show(i)} aria-label={`Open photo: ${ph.caption}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={ph.src} alt={ph.alt} width={ph.w} height={ph.h} loading="lazy" decoding="async" />
      <span>{ph.caption}</span>
    </button>)}</div>
    <dialog ref={dialog} className="lb" aria-label="Photo viewer" onClose={() => setOpen(null)} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
      {cur && <figure>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cur.src} alt={cur.alt} width={cur.w} height={cur.h} />
        <figcaption>{cur.caption}<span>{open! + 1} / {photos.length}</span></figcaption>
      </figure>}
      <button type="button" className="lb-x" aria-label="Close photo" onClick={() => dialog.current?.close()}>×</button>
      <button type="button" className="lb-nav lb-prev" aria-label="Previous photo" onClick={() => step(-1)}>‹</button>
      <button type="button" className="lb-nav lb-next" aria-label="Next photo" onClick={() => step(1)}>›</button>
    </dialog>
  </>;
}
