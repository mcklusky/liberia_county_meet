"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { CURRENCY, TICKET_CATEGORIES } from "@/lib/ticketing/prices";

const PRICE_MANAGERS = ["platform_super_admin", "competition_director", "competition_admin", "ticketing_manager"];
export type PriceState = { error?: string; ok?: string } | undefined;

const whole = (label: string, max: number) => z.coerce.number({ message: `${label} must be a number.` }).int(`${label} must be a whole number.`).min(0, `${label} can't be negative.`).max(max, `${label} is too large.`);

export async function saveTicketPrices(_prev: PriceState, formData: FormData): Promise<PriceState> {
  const me = await getCurrentUser();
  if (!me || !me.roles.some((r) => PRICE_MANAGERS.includes(r))) return { error: "You don't have permission to change ticket prices." };

  const fixtureId = z.string().uuid().safeParse(formData.get("fixtureId"));
  if (!fixtureId.success) return { error: "Choose a match." };
  const rows: { name: string; priceMinor: bigint; capacity: number }[] = [];
  for (const [i, c] of TICKET_CATEGORIES.entries()) {
    const price = whole(`${c.name} price`, 1_000_000).safeParse(formData.get(`price${i}`));
    if (!price.success) return { error: price.error.issues[0].message };
    const seats = whole(`${c.name} seats`, 200_000).safeParse(formData.get(`seats${i}`));
    if (!seats.success) return { error: seats.error.issues[0].message };
    rows.push({ name: c.name, priceMinor: BigInt(price.data) * BigInt(100), capacity: seats.data });
  }

  const fixture = await prisma.fixture.findUnique({ where: { id: fixtureId.data } });
  if (!fixture) return { error: "Match not found." };

  try {
    await prisma.$transaction(async (tx) => {
      const event = await tx.ticketedEvent.findFirst({ where: { fixtureId: fixture.id }, include: { ticketTypes: true } })
        ?? await tx.ticketedEvent.create({ data: { competitionId: fixture.competitionId, fixtureId: fixture.id, venueId: fixture.venueId, name: `Match ${fixture.slug ?? fixture.id}`, currency: CURRENCY }, include: { ticketTypes: true } });
      const before = event.ticketTypes.map((t) => ({ name: t.name, price: Number(t.priceMinor) / 100, capacity: t.capacity }));
      for (const r of rows) {
        const sold = event.ticketTypes.find((t) => t.name === r.name)?.sold ?? 0;
        // Never shrink seats below tickets already sold: that would oversell.
        if (r.capacity < sold) throw new Error(`${r.name} already has ${sold} tickets sold; seats can't go below that.`);
        await tx.ticketType.upsert({ where: { eventId_name: { eventId: event.id, name: r.name } }, create: { eventId: event.id, ...r }, update: { priceMinor: r.priceMinor, capacity: r.capacity } });
      }
      await tx.auditEvent.create({ data: {
        actorId: me.id, action: "ticket_prices.update", objectType: "TicketedEvent", objectId: event.id,
        before, after: rows.map((r) => ({ name: r.name, price: Number(r.priceMinor) / 100, capacity: r.capacity })),
      } });
    });
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/tickets");
  revalidatePath("/admin/ticketing");
  return { ok: "Prices saved. The Tickets page shows them now." };
}
