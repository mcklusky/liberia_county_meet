"use client";

import { useState } from "react";
import { fixtures } from "@/lib/site-data";
import { Kit } from "@/components/site/kit";
import { fmtDay } from "@/components/site/ui";

type Pick = { home: string; away: string };

export function FanZone() {
  const matches = fixtures.filter((f) => f.sport === "Football").slice(0, 5);
  const [picks, setPicks] = useState<Record<string, Pick>>({});
  const [message, setMessage] = useState("");
  const set = (id: string, side: keyof Pick, v: string) => setPicks((p) => ({ ...p, [id]: { ...(p[id] ?? { home: "", away: "" }), [side]: v.replace(/\D/g, "").slice(0, 2) } }));
  const save = () => {
    const n = Object.values(picks).filter((p) => p.home !== "" && p.away !== "").length;
    setMessage(n ? `Saved ${n} ${n === 1 ? "prediction" : "predictions"} on this device.` : "Enter both scores for at least one match first.");
  };
  return <div className="fz">
    <ol className="fz-list">{matches.map((m) => <li key={m.id} className="fz-row">
      <span className="fz-meta">{fmtDay(m.date)}, Group {m.group}<span>{m.venue}</span></span>
      <span className="fz-team"><Kit county={m.home} size={40} /><b>{m.home}</b></span>
      <span className="fz-score">
        <input inputMode="numeric" aria-label={`${m.home} goals`} value={picks[m.id]?.home ?? ""} onChange={(e) => set(m.id, "home", e.target.value)} />
        <i>–</i>
        <input inputMode="numeric" aria-label={`${m.away} goals`} value={picks[m.id]?.away ?? ""} onChange={(e) => set(m.id, "away", e.target.value)} />
      </span>
      <span className="fz-team fz-away"><b>{m.away}</b><Kit county={m.away} size={40} /></span>
    </li>)}</ol>
    <div className="fz-actions"><button type="button" className="btn btn-red" onClick={save}>Save predictions</button><p role="status">{message}</p></div>
  </div>;
}
