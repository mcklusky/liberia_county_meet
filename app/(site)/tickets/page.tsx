import { TicketBuilder } from "@/components/ticket-builder";
import { PageHead } from "@/components/site/ui";

export const metadata = { title: "Tickets | National County Sports Meet" };

export default function TicketsPage() {
  return <>
    <PageHead title="Tickets" lead="Pick a match and your seats. Prices are examples: ticket sales are not open on this site yet." />
    <div className="wrap pg"><TicketBuilder /></div>
  </>;
}
