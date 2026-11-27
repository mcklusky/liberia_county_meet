"use client";

import { useEffect, useRef, useState } from "react";
import type { Ad } from "@/lib/ads";
import { AdBanner } from "@/components/site/ad-banner";

const SEEN = "lcm-popup-ad-seen";

/** Pop-up ad: opens once per visit after a delay. Closes with ×, Esc or a click outside. */
export function PopupAd({ ad, delaySeconds }: { ad: Ad; delaySeconds: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(SEEN)) return;
    const t = setTimeout(() => { setReady(true); dialog.current?.showModal(); sessionStorage.setItem(SEEN, "1"); }, delaySeconds * 1000);
    return () => clearTimeout(t);
  }, [delaySeconds]);

  return <dialog ref={dialog} className="pop" aria-label="Advertisement" onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
    {ready && <div className="pop-in">
      <button type="button" className="pop-x" aria-label="Close advertisement" onClick={() => dialog.current?.close()}>×</button>
      <AdBanner ad={ad} />
    </div>}
  </dialog>;
}
