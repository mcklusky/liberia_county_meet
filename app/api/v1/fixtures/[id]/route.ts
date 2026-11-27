import { getFixture } from "@/lib/data";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fixture = await getFixture(id);
  if (!fixture) return Response.json({ error: { code: "not_found", message: "Fixture not found" } }, { status: 404 });
  const { dbId: _db, demoDraft: _d, demoOverride: _o, ...data } = fixture;
  return Response.json({ data }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=120" } });
}
