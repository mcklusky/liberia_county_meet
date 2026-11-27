import { TicketPrices } from "@/components/ticket-prices";
import { getFixtures } from "@/lib/data";
import { requireArea } from "@/lib/session";
import { TICKET_CATEGORIES, getTicketPrices } from "@/lib/ticketing/prices";

export default async function TicketAdminPage() {
  await requireArea("/admin");
  const [fixtures, prices] = await Promise.all([getFixtures(), getTicketPrices()]);
  const matches = fixtures.filter((f) => f.status === "scheduled" || f.status === "postponed").map((f) => ({
    id: f.dbId!, label: `${f.home} vs ${f.away}, ${f.sport}, ${f.date}`, prices: prices[f.dbId!] ?? [],
  }));
  const priced = matches.filter((m) => m.prices.length).length;
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">TICKETING & ADMISSION</div><h1>Ticketing setup</h1><p className="intro-copy">Set the price and number of seats for each ticket category, match by match.</p></div></div>
    <div className="admin-stats"><div className="admin-stat"><small>PAYMENT PROVIDER</small><b className="pending-value">Not selected</b></div><div className="admin-stat"><small>MATCHES WITH PRICES</small><b>{priced} of {matches.length}</b></div><div className="admin-stat"><small>CURRENCY</small><b>L$</b></div></div>
    <div className="admin-notice"><b>Checkout is still off</b><span>Fans can see prices and build an order, but no payment is taken until a payment provider is connected.</span></div>
    <TicketPrices matches={matches} categories={TICKET_CATEGORIES} />
  </div>;
}
