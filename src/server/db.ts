import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { getEnv } from "./env";

const globalForPrisma = globalThis as unknown as { amairaPrisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const env = getEnv();
  const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
  const client = new PrismaClient({ adapter });
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.amairaPrisma = client;
  }
  return client;
}

function getPrismaClient(): PrismaClient {
  if (globalForPrisma.amairaPrisma) return globalForPrisma.amairaPrisma;
  return createPrismaClient();
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, property, receiver) {
    const client = getPrismaClient() as unknown as Record<PropertyKey, unknown>;
    const value = Reflect.get(client, property, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
  set(_target, property, value) {
    const client = getPrismaClient() as unknown as Record<PropertyKey, unknown>;
    Reflect.set(client, property, value);
    return true;
  },
});
