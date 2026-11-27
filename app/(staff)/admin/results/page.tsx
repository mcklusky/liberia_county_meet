import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { APPROVERS, eventLabel } from "@/lib/scoring";
import { ResultInbox, type InboxItem } from "@/components/result-inbox";

export const metadata = { title: "Result approvals | Admin" };

export default async function ResultsPage() {
  await connection();
  const me = await getCurrentUser();
  const results = await prisma.result.findMany({
    orderBy: { submittedAt: "desc" }, take: 60,
    include: { fixture: { include: { sport: true, group: true, homeTeam: { include: { county: true } }, awayTeam: { include: { county: true } }, events: { orderBy: { sequence: "asc" } } } } },
  });
  const users = await prisma.user.findMany({ where: { id: { in: results.map((r) => r.submittedBy).filter((x): x is string => !!x) } }, select: { id: true, name: true, email: true } });
  const who = (id: string | null) => users.find((u) => u.id === id)?.name ?? users.find((u) => u.id === id)?.email ?? "unknown";

  const items: InboxItem[] = results.map((r) => {
    const f = r.fixture;
    const corrected = new Set(f.events.map((e) => e.correctionOfId).filter(Boolean));
    const side = (teamId: string | null) => teamId === f.homeTeamId ? f.homeTeam.county.name : teamId === f.awayTeamId ? f.awayTeam.county.name : "";
    return {
      id: r.id, home: f.homeTeam.county.name, away: f.awayTeam.county.name, homeScore: r.homeScore, awayScore: r.awayScore, status: r.status,
      meta: `${f.sport.name} · Group ${f.group?.code ?? ""} · ${f.scheduledAt.toISOString().slice(0, 10)}`,
      submittedAt: r.submittedAt.toISOString(), submittedBy: who(r.submittedBy), reviewNote: r.reviewNote, reviewedAt: r.reviewedAt?.toISOString() ?? null,
      events: f.events.map((e) => ({ id: e.id, minute: e.matchClock, correction: e.eventType === "correction", struck: corrected.has(e.id),
        text: `${eventLabel[e.eventType] ?? e.eventType}${side(e.teamId) ? ` · ${side(e.teamId)}` : ""}${e.correctionReason ? ` — ${e.correctionReason}` : ""}` })),
    };
  });

  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">MATCH OPERATIONS</div><h1>Result approvals</h1><p className="intro-copy">Check the score against the match timeline. Approved results update the standings straight away.</p></div></div>
    <ResultInbox pending={items.filter((i) => i.status === "submitted" || i.status === "disputed")} reviewed={items.filter((i) => i.status === "approved" || i.status === "voided").slice(0, 20)} canReview={!!me?.roles.some((r) => APPROVERS.includes(r))} />
  </div>;
}
