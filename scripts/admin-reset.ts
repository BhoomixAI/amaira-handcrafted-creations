import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

function requireEnv(name: "ADMIN_EMAIL_RESET" | "ADMIN_PASSWORD_RESET"): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function main(): Promise<void> {
  const email = requireEnv("ADMIN_EMAIL_RESET").trim().toLowerCase();
  const password = requireEnv("ADMIN_PASSWORD_RESET");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD_RESET must be at least 12 characters");

  const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL or DIRECT_URL is required");

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email },
      update: { role: "ADMIN", passwordHash },
      create: { email, role: "ADMIN", passwordHash },
    });
    console.log(`email=${user.email} role=${user.role}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Admin reset failed");
  process.exitCode = 1;
});
