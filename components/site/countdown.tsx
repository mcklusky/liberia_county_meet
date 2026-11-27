"use client";

import { useEffect, useState } from "react";

const pad = (n: number) => String(n).padStart(2, "0");

/** Ticks down to `to`. Renders dashes until mounted so server and client markup match. */
export function Countdown({ to }: { to: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const t = new Date(to).getTime();
    const tick = () => setLeft(Math.max(0, t - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [to]);
  const s = left === null ? null : Math.floor(left / 1000);
  const parts: [string, number | null][] = [["days", s === null ? null : Math.floor(s / 86400)], ["hrs", s === null ? null : Math.floor((s % 86400) / 3600)], ["min", s === null ? null : Math.floor((s % 3600) / 60)], ["sec", s === null ? null : s % 60]];
  return <div className="cd" role="timer" aria-label="Time until the opening match">
    {parts.map(([label, v]) => <div key={label}><b>{v === null ? "--" : pad(v)}</b><span>{label}</span></div>)}
  </div>;
}
