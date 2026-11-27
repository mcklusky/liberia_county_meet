import { TicketBuilder } from "@/components/ticket-builder";
import { getFixtures } from "@/lib/data";
import { getTicketPrices } from "@/lib/ticketing/prices";

export const metadata = { title: "Tickets | National County Sports Meet" };

export default async function TicketsPage() {
  const [fixtures, prices] = await Promise.all([getFixtures(), getTicketPrices()]);
  const upcoming = fixtures.filter((f) => f.status === "scheduled");
  return <section className="page-wrap"><div className="eyebrow">MATCHDAY ADMISSION</div><h1 className="page-title">Find your <em>seat.</em></h1><p className="intro-copy">Choose a match and your seats. Prices are set by the organisers; online payment opens once they confirm the payment provider.</p><TicketBuilder fixtures={upcoming} prices={prices} /></section>;
}
