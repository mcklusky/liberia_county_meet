import { AgentSales } from "@/components/agent-sales";

export default function AgentPage(){return <section className="page-wrap"><div className="eyebrow">AUTHORISED TICKET AGENT</div><h1 className="page-title">Matchday <em>sales.</em></h1><p className="intro-copy">Sell an assigned ticket category and reconcile cash against issued passes.</p><AgentSales/><p className="notice">Agent account, venue assignment, ticket inventory, currency and sale persistence are not configured.</p></section>}
