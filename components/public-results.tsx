"use client";

import { useEffect, useState } from "react";
type LocalResult={id:string;home:string;away:string;homeScore:number;awayScore:number;status:string;submittedAt:string};
export function PublicResults(){const [results,setResults]=useState<LocalResult[]>([]);useEffect(()=>{try{setResults((JSON.parse(localStorage.getItem("lcm-results-demo")||"[]") as LocalResult[]).filter((item)=>item.status==="approved"))}catch{}},[]);return results.length?<div className="panel approved-results">{results.map((result)=><div className="approved-result" key={result.id}><span>{new Date(result.submittedAt).toLocaleDateString()}</span><b>{result.home}</b><strong>{result.homeScore} — {result.awayScore}</strong><b>{result.away}</b><small>Approved result</small></div>)}</div>:<div className="empty-state"><b>No results published for 2026/27 yet.</b><p>The meet opens December 5. Approved results update standings and the public record.</p></div>}
