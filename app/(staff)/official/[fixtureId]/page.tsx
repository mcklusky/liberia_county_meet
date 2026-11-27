import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { requireArea } from "@/lib/session";
import { canScore, loadConsoleState } from "@/lib/scoring";
import { ScoringConsole } from "@/components/scoring-console";

export default async function OfficialMatchPage({ params }: { params: Promise<{ fixtureId: string }> }) {
  await connection();
  const me = await requireArea("/official");
  const { fixtureId } = await params;
  const f = await prisma.fixture.findFirst({ where: /^[0-9a-f-]{36}$/i.test(fixtureId) ? { id: fixtureId } : { slug: fixtureId }, include: { sport: true, group: true, venue: true, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } } } });
  if (!f) notFound();
  if (!(await canScore(me, f.id))) return <section className="page-wrap"><div className="eyebrow">MATCH OFFICIAL</div><h1 className="page-title">Not <em>assigned.</em></h1><p className="intro-copy">You aren&apos;t assigned to score this match. Ask a competition admin to assign you.</p><Link className="action-button" href="/official">← My matches</Link></section>;
  const state = (await loadConsoleState(f.id))!;
  return <section className="page-wrap"><div className="eyebrow">MATCH OFFICIAL · {f.venue.name.toUpperCase()}</div><h1 className="page-title">Live <em>scoring.</em></h1>
    <ScoringConsole fixtureId={f.id} home={f.homeTeam.county.name} away={f.awayTeam.county.name} meta={`${f.sport.name} · Group ${f.group?.code ?? ""}`} initial={state} />
  </section>;
}
