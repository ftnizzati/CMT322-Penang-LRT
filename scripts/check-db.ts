// Tests the connection the live website uses (DATABASE_URL).
// Run with: npx tsx scripts/check-db.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  console.log(`Read OK: ${await db.user.count()} users`);
  await db.$transaction(async (tx) => {
    await tx.user.count();
  });
  console.log("Transaction OK");
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
