import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { findDuplicates, normName } from "@/lib/rosters";
import { RosterInbox, type RosterReviewItem } from "@/components/roster-inbox";

export const metadata = { title: "Roster review | Admin" };

export default async function EntryAdminPage() {
  await connection();
  const teams = await prisma.team.findMany({ include: { county: true, sport: true, roster: { include: { participant: true } } }, orderBy: [{ county: { name: "asc" } }, { sport: { name: "asc" } }] });

  const pending: RosterReviewItem[] = await Promise.all(teams.filter((t) => t.rosterStatus === "submitted").map(async (t) => {
    const current = t.roster.filter((e) => e.version === t.rosterVersion);
    const approved = t.approvedRosterVersion ? t.roster.filter((e) => e.version === t.approvedRosterVersion) : [];
    const approvedNames = new Set(approved.map((e) => normName(e.participant.publicName)));
    const currentNames = new Set(current.map((e) => normName(e.participant.publicName)));
    return {
      teamId: t.id, county: t.county.name, sport: t.sport.name, manager: t.managerName ?? "", version: t.rosterVersion, approvedVersion: t.approvedRosterVersion,
      submittedAt: t.rosterSubmittedAt?.toISOString() ?? null, changeReason: t.rosterChangeReason,
      players: current.sort((a, b) => Number(a.jerseyNumber) - Number(b.jerseyNumber)).map((e) => ({ jersey: e.jerseyNumber ?? "", name: e.participant.publicName, position: e.position ?? "", change: approvedNames.has(normName(e.participant.publicName)) ? "same" : "added" })),
      removed: approved.filter((e) => !currentNames.has(normName(e.participant.publicName))).map((e) => ({ jersey: e.jerseyNumber ?? "", name: e.participant.publicName })),
      duplicates: await findDuplicates(t.id, t.sportId, current.map((e) => e.participant.publicName)),
    };
  }));

  const summary = teams.map((t) => ({ county: t.county.name, sport: t.sport.name, status: t.rosterStatus, players: t.roster.filter((e) => e.version === (t.rosterStatus === "approved" ? t.approvedRosterVersion : t.rosterVersion)).length }));
  const count = (s: string) => teams.filter((t) => t.rosterStatus === s).length;

  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">COUNTIES & TEAMS</div><h1>Roster review</h1><p className="intro-copy">Approve county squads. Changes to approved rosters show what was added and removed.</p></div><Link className="action-button primary" href="/portal/county">Open county portal ↗</Link></div>
    <div className="admin-stats"><div className="admin-stat"><small>Waiting for review</small><b>{count("submitted")}</b></div><div className="admin-stat"><small>Approved</small><b>{count("approved")}</b></div><div className="admin-stat"><small>Sent back</small><b>{count("rejected")}</b></div><div className="admin-stat"><small>Teams</small><b>{teams.length}</b></div></div>
    <div style={{ marginTop: 16 }}><RosterInbox pending={pending} summary={summary} /></div>
  </div>;
}
