import "server-only";
import { prisma } from "@/lib/db";

/** Ticket categories offered at every match. Admins set each one's price and seats per match. */
export const TICKET_CATEGORIES = [
  { name: "Grandstand", note: "Covered seating" },
  { name: "County stand", note: "With the travelling supporters" },
  { name: "Youth", note: "Under 18" },
] as const;
export const CURRENCY = "LRD";

export type PublicPrice = { name: string; note: string; price: number; capacity: number; left: number };

/** Prices per fixture database id, in whole Liberian dollars. Fixtures with no prices set are absent. */
export async function getTicketPrices(): Promise<Record<string, PublicPrice[]>> {
  const events = await prisma.ticketedEvent.findMany({ where: { fixtureId: { not: null } }, include: { ticketTypes: true } });
  const out: Record<string, PublicPrice[]> = {};
  for (const ev of events) {
    const types = TICKET_CATEGORIES.flatMap((c) => {
      const t = ev.ticketTypes.find((x) => x.name === c.name);
      return t ? [{ name: c.name, note: c.note, price: Number(t.priceMinor) / 100, capacity: t.capacity, left: Math.max(0, t.capacity - t.sold) }] : [];
    });
    if (types.length) out[ev.fixtureId!] = types;
  }
  return out;
}
