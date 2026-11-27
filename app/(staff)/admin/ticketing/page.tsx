import { TicketConfiguration } from "@/components/ticket-configuration";

export default function TicketAdminPage() {
  return <div className="admin-main"><div className="admin-topline"><div><div className="eyebrow">TICKETING & ADMISSION</div><h1>Ticketing setup</h1><p className="intro-copy">Draft event capacities, ticket categories, sales windows and admission windows.</p></div></div>
    <div className="admin-stats"><div className="admin-stat"><small>PAYMENT PROVIDER</small><b className="pending-value">Not selected</b></div><div className="admin-stat"><small>LIVE INVENTORY</small><b>—</b></div><div className="admin-stat"><small>PAID ORDERS</small><b>—</b></div><div className="admin-stat"><small>ISSUED TICKETS</small><b>—</b></div></div>
    <div className="admin-notice"><b>Checkout disabled</b><span>Provider support for Liberia-based merchants, settlement, official currency, prices and refund terms still needs confirmation. Drafts do not create live inventory or take payment.</span></div>
    <TicketConfiguration />
  </div>;
}
