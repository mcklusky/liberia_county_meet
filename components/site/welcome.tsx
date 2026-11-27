"use client";

import { useEffect, useRef } from "react";

const KEY = "lcm-welcome-seen";
const RING = ["#e0263a", "#f2b544", "#1f8a3c", "#1d5ba6", "#7b3f8f"];

/** Animated emblem splash, first page of a visit only. Rendered by the server so it covers the page from the first paint;
 *  the inline script hides it before paint for returning visitors and reduced-motion users. */
export function Welcome() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || node.hidden) return;
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    const done = () => { node.classList.add("wl-out"); setTimeout(() => { node.hidden = true; }, 500); };
    const t = setTimeout(done, 2600);
    const skip = () => { clearTimeout(t); done(); };
    node.addEventListener("click", skip);
    window.addEventListener("keydown", skip, { once: true });
    return () => { clearTimeout(t); window.removeEventListener("keydown", skip); };
  }, []);

  return <>
    <div ref={el} className="wl" role="presentation" aria-hidden="true" suppressHydrationWarning>
      <div className="wl-mark">
        <svg className="wl-ring" viewBox="0 0 200 200">
          {RING.map((c, i) => <circle key={c} cx="100" cy="100" r="92" fill="none" stroke={c} strokeWidth="7" pathLength="500" strokeDasharray="94 406" strokeDashoffset={-i * 100} style={{ animationDelay: `${0.45 + i * 0.12}s` }} />)}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/emblem-transparent.png" alt="" width={318} height={420} />
      </div>
      <p className="wl-name"><small>National County</small>Sports Meet</p>
      <p className="wl-skip">Tap to skip</p>
    </div>
    <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.currentScript.previousElementSibling.hidden=true}catch(e){}` }} />
  </>;
}
