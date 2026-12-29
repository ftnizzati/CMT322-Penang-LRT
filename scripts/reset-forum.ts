// Clears test posts from the forum and puts the sample discussions back, ready for a demo.
// Only forum data is touched: accounts, passwords, announcements and complaints stay as they are.
//   npx tsx scripts/reset-forum.ts             shows what would be removed, changes nothing
//   npx tsx scripts/reset-forum.ts --confirm   saves a backup, then resets the forum
import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createSeed } from "../src/lib/mockData";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

/** Sample reports on the spam post, so the moderation page has something to review. */
const SPAM_REPORTS = [
  { by: "u1", reason: "spam", details: "This post is advertising and has nothing to do with the LRT.", hoursAgo: 5 },
  { by: "u2", reason: "spam", details: null, hoursAgo: 3 },
  { by: "u3", reason: "inappropriate", details: "The link could be a scam.", hoursAgo: 1 },
] as const;

/** Which sample accounts like which discussion. */
const LIKES: Record<string, string[]> = { f1: ["u2", "u3"], f2: ["u1", "u3"], f3: ["u1"], f4: ["u2", "u3"] };

/** Sample dates are relative to today, so one can fall later today. Never save a future date. */
const past = (iso: string) => new Date(Math.min(Date.parse(iso), Date.now() - 60_000));

async function main() {
  const seed = createSeed();
  const current = await db.forumPost.findMany({
    include: {
      author: { select: { name: true } },
      replies: { include: { flags: true } },
      attachments: true,
      likes: true,
      flags: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const samplePosts = new Set(seed.forum.map((p) => p.id));
  console.log(`\nThe forum has ${current.length} discussions now:`);
  for (const p of current) {
    const reports = p.flags.length + p.replies.reduce((n, r) => n + r.flags.length, 0);
    console.log(
      `  ${samplePosts.has(p.id) ? "[sample]     " : "[will delete]"} "${p.title}" by ${p.author.name}` +
        ` (${p.replies.length} replies, ${p.attachments.length} photos, ${reports} reports)`,
    );
  }

  if (!process.argv.includes("--confirm")) {
    console.log(
      `\nNothing was changed. A reset deletes every [will delete] discussion and restores the ${samplePosts.size} samples,` +
        "\nwhich also clears any replies, likes and reports added to them." +
        "\nTo go ahead: npx tsx scripts/reset-forum.ts --confirm\n",
    );
    return;
  }

  // Find every account before deleting anything. Ids differ if someone registered on the website.
  const idFor = new Map<string, string>();
  for (const u of seed.users) {
    const row = await db.user.findUnique({ where: { email: u.email.toLowerCase() } });
    if (row) idFor.set(u.id, row.id);
  }
  const spammer = await db.user.findUnique({ where: { email: "spam@demo.my" } });
  const account = (id: string) => {
    const found = idFor.get(id);
    if (!found) throw new Error("A demo account is missing. Run: npx tsx prisma/seed.ts");
    return found;
  };
  if (!spammer) throw new Error("The spam demo account is missing. Run: npx tsx prisma/seed.ts");

  const create = seed.forum.map((p) =>
    db.forumPost.create({
      data: {
        id: p.id,
        title: p.title,
        category: p.category,
        body: p.body,
        createdAt: past(p.createdAt),
        reported: p.reported,
        authorId: p.reported ? spammer.id : account(p.authorId),
        replies: {
          create: p.replies.map((r) => ({
            id: r.id,
            body: r.body,
            createdAt: past(r.createdAt),
            official: r.official,
            authorId: account(r.authorId),
          })),
        },
        likes: { create: (LIKES[p.id] ?? []).map((id) => ({ userId: account(id) })) },
        flags: p.reported
          ? {
              create: SPAM_REPORTS.map(({ by, reason, details, hoursAgo }) => ({
                reason,
                details,
                reporterId: account(by),
                createdAt: new Date(Date.now() - hoursAgo * 3_600_000),
              })),
            }
          : undefined,
      },
    }),
  );

  mkdirSync("backups", { recursive: true });
  const file = `backups/forum-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
  writeFileSync(file, JSON.stringify(current, null, 2));

  // One transaction: if any step fails, the forum stays exactly as it was.
  // Replies, photos, likes and reports are deleted together with their discussion.
  await db.$transaction([db.forumPost.deleteMany({ where: { id: { in: current.map((p) => p.id) } } }), ...create]);
  console.log(`\nDone: the forum now has ${await db.forumPost.count()} sample discussions. Backup saved in ${file}\n`);
}

main()
  .catch((error) => {
    console.error(`\nStopped, the forum was not changed: ${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
