import { z } from "zod";
import { getFixtures } from "@/lib/data";

const querySchema = z.object({ sport: z.enum(["Football", "Basketball", "Kickball"]).optional(), group: z.enum(["A", "B", "C", "D"]).optional(), county: z.string().trim().min(1).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) });

export async function GET(request: Request) {
  const parsed = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success) return Response.json({ error: { code: "validation_error", message: "Invalid fixture filters", fields: parsed.error.flatten().fieldErrors } }, { status: 400 });
  const { sport, group, county, page, limit } = parsed.data;
  const all = (await getFixtures()).filter((f) => (!sport || f.sport === sport) && (!group || f.group === group) && (!county || `${f.home} ${f.away}`.toLowerCase().includes(county.toLowerCase())));
  const start = (page - 1) * limit;
  return Response.json({ data: all.slice(start, start + limit).map(({ dbId: _db, demoDraft: _d, demoOverride: _o, ...f }) => f), pagination: { page, limit, total: all.length, hasMore: start + limit < all.length } }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
}
