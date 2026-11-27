import { notFound } from "next/navigation";
import { MatchDetails } from "@/components/match-details";
import { AutoRefresh } from "@/components/auto-refresh";
import { getFixture, getMatchEvents } from "@/lib/data";

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fixture = await getFixture(id);
  if (!fixture) notFound();
  const events = await getMatchEvents(fixture.dbId!);
  return <>{fixture.status === "live" && <AutoRefresh seconds={10} />}<MatchDetails fixture={fixture} events={events} /></>;
}
