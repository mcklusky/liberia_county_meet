import { z } from "zod";
import { getStandings } from "@/lib/data";

const querySchema = z.object({ group: z.enum(["A", "B", "C", "D"]).optional(), sport: z.enum(["football", "basketball", "kickball"]).default("football") });

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: { code: "validation_error", message: "Group must be A, B, C or D" } }, { status: 400 });
  const tables = await getStandings(parsed.data.sport);
  const groups = parsed.data.group ? [parsed.data.group] : ["A", "B", "C", "D"];
  const data = groups.flatMap((group) => tables[group].map((r, i) => ({ position: i + 1, county: r.name, group, played: r.played, wins: r.wins, draws: r.draws, losses: r.losses, goalsFor: r.goalsFor, goalsAgainst: r.goalsAgainst, goalDifference: r.goalsFor - r.goalsAgainst, points: r.points })));
  return Response.json({ data, sport: parsed.data.sport, source: "approved results" }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
}
