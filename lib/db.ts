import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL must be configured before database operations are enabled.");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// Created on first use, not at import, so `next build` works without DATABASE_URL.
export const prisma = new Proxy({} as PrismaClient, {
  get: (_, key) => {
    const client = (globalForPrisma.prisma ??= createPrismaClient());
    const value = Reflect.get(client, key);
    return typeof value === "function" ? value.bind(client) : value; // $transaction etc. need `this` = client
  },
});
