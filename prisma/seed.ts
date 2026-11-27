import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { counties, fixtures } from "../lib/site-data";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

// "6:00 PM" -> 18:00 Monrovia time (GMT, no DST). "TBA" -> unconfirmed, stored at 00:00.
function toDate(date: string, time: string) {
  const m = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return { at: new Date(`${date}T00:00:00Z`), confirmed: false };
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === "PM") h += 12;
  return { at: new Date(`${date}T${String(h).padStart(2, "0")}:${m[2]}:00Z`), confirmed: true };
}

async function main() {
  const org = await prisma.organization.upsert({ where: { slug: "lncm" }, update: {}, create: { name: "Liberia National Counties Meet", slug: "lncm" } });
  const comp = await prisma.competition.upsert({
    where: { slug: "2026-27" }, update: {},
    create: { organizationId: org.id, name: "2026/27 National County Sports Meet", slug: "2026-27", season: "2026/27", status: "published", startDate: new Date("2026-12-05T00:00:00Z") },
  });

  const sports: Record<string, string> = {};
  for (const name of ["Football", "Basketball", "Kickball"]) {
    const s = await prisma.sport.upsert({ where: { slug: name.toLowerCase() }, update: {}, create: { name, slug: name.toLowerCase() } });
    sports[name] = s.id;
    await prisma.competitionSport.upsert({ where: { competitionId_sportId: { competitionId: comp.id, sportId: s.id } }, update: {}, create: { competitionId: comp.id, sportId: s.id } });
  }

  const stage = await prisma.stage.upsert({ where: { competitionId_name: { competitionId: comp.id, name: "Group stage" } }, update: {}, create: { competitionId: comp.id, name: "Group stage", stageType: "group", sortOrder: 1 } });
  const groups: Record<string, string> = {};
  for (const code of ["A", "B", "C", "D"]) {
    const g = await prisma.group.upsert({ where: { stageId_code: { stageId: stage.id, code } }, update: {}, create: { stageId: stage.id, code, name: `Group ${code}` } });
    groups[code] = g.id;
  }

  const countyIds: Record<string, string> = {};
  for (const c of counties) {
    const row = await prisma.county.upsert({ where: { slug: c.slug }, update: { groupCode: c.group, flagUrl: c.flag }, create: { name: c.name, slug: c.slug, groupCode: c.group, flagUrl: c.flag } });
    countyIds[c.name] = row.id;
  }

  // One team per county per sport. divisionId is null, so look up with findFirst (NULL never matches a compound unique).
  const teamIds: Record<string, string> = {};
  for (const c of counties) for (const [sport, sportId] of Object.entries(sports)) {
    const existing = await prisma.team.findFirst({ where: { competitionId: comp.id, countyId: countyIds[c.name], sportId, divisionId: null } });
    const t = existing ?? await prisma.team.create({ data: { competitionId: comp.id, countyId: countyIds[c.name], sportId, name: `${c.name} ${sport}` } });
    teamIds[`${c.name}|${sport}`] = t.id;
  }

  const venueIds: Record<string, string> = {};
  for (const f of fixtures) {
    if (venueIds[f.venue]) continue;
    const v = await prisma.venue.upsert({ where: { competitionId_name: { competitionId: comp.id, name: f.venue } }, update: {}, create: { competitionId: comp.id, name: f.venue, city: f.city } });
    venueIds[f.venue] = v.id;
  }

  let created = 0, synced = 0;
  for (const f of fixtures) {
    const { at, confirmed } = toDate(f.date, f.time);
    const existing = await prisma.fixture.findUnique({ where: { slug: f.id }, include: { venue: true } });
    if (existing) {
      // Sync published times/venues only for matches nobody has started, and never undo an admin's own schedule edit.
      const editedByAdmin = await prisma.auditEvent.findFirst({ where: { objectType: "Fixture", objectId: existing.id, action: "fixture.update" } });
      const changed = existing.scheduledAt.getTime() !== at.getTime() || existing.timeConfirmed !== confirmed || existing.venueId !== venueIds[f.venue];
      if (changed && !editedByAdmin && ["scheduled", "ready"].includes(existing.status)) {
        await prisma.fixture.update({ where: { id: existing.id }, data: { scheduledAt: at, timeConfirmed: confirmed, venueId: venueIds[f.venue] } });
        synced++;
      }
      continue;
    }
    created++;
    await prisma.fixture.upsert({
      where: { slug: f.id }, update: {},
      create: {
        slug: f.id, competitionId: comp.id, sportId: sports[f.sport], stageId: stage.id, groupId: groups[f.group], venueId: venueIds[f.venue],
        homeTeamId: teamIds[`${f.home}|${f.sport}`], awayTeamId: teamIds[`${f.away}|${f.sport}`], scheduledAt: at, timeConfirmed: confirmed,
      },
    });
  }

  const email = (process.env.SEED_ADMIN_EMAIL || "admin@countymeet.local").toLowerCase();
  const existingAdmin = await prisma.user.findUnique({ where: { email } });
  if (!existingAdmin) {
    const password = process.env.SEED_ADMIN_PASSWORD || randomBytes(9).toString("base64url");
    const admin = await prisma.user.create({ data: { email, name: "Platform Admin", passwordHash: await bcrypt.hash(password, 12) } });
    await prisma.roleAssignment.create({ data: { userId: admin.id, role: "platform_super_admin" } });
    console.log(`\nAdmin account created\n  email:    ${email}\n  password: ${password}\n  (change it after first sign-in)\n`);
  } else {
    console.log(`Admin ${email} already exists; password unchanged.`);
  }

  console.log(`Seeded: ${counties.length} counties, ${Object.keys(sports).length} sports, ${Object.keys(teamIds).length} teams, ${Object.keys(venueIds).length} venues, ${fixtures.length} fixtures (${created} new, ${synced} times/venues updated).`);
}

main().finally(() => prisma.$disconnect());
