import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createSeed } from "../src/lib/mockData";
import { SAMPLE_STATIONS } from "../src/lib/sample-data";
import { DIRECTORY, EMERGENCY_NUMBERS, FAQS } from "../src/features/faq/data";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL! }),
});

type Seed = ReturnType<typeof createSeed>;

/** Sample discussions. Rows that already exist are left alone, so it is safe to run again. */
async function seedForum(forum: Seed["forum"], users: Seed["users"], passwordHash: string) {
  // Look accounts up by email, because their id differs if they registered through the website.
  const idFor = new Map<string, string>();
  for (const u of users) {
    const row = await db.user.findUniqueOrThrow({ where: { email: u.email.toLowerCase() } });
    idFor.set(u.id, row.id);
  }
  // A blocked account owns the sample spam post, which gives moderators something to review.
  const spammer = await db.user.upsert({
    where: { email: "spam@demo.my" },
    update: {},
    create: { name: "Spam Account", email: "spam@demo.my", passwordHash, active: false },
  });

  for (const p of forum) {
    if (await db.forumPost.findUnique({ where: { id: p.id } })) continue;
    await db.forumPost.create({
      data: {
        id: p.id,
        title: p.title,
        category: p.category,
        body: p.body,
        createdAt: new Date(p.createdAt),
        reported: p.reported,
        authorId: p.reported ? spammer.id : idFor.get(p.authorId)!,
        replies: {
          create: p.replies.map((r) => ({
            id: r.id,
            body: r.body,
            createdAt: new Date(r.createdAt),
            official: r.official,
            authorId: idFor.get(r.authorId)!,
          })),
        },
        flags: p.reported ? { create: { reason: "spam", reporterId: idFor.get("u1")! } } : undefined,
      },
    });
  }
}

async function main() {
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 10) {
    throw new Error("Add SEED_PASSWORD (at least 10 characters) to your .env file first.");
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const seed = createSeed();

  for (const u of seed.users) {
    const data = {
      id: u.id,
      name: u.name,
      email: u.email.toLowerCase(),
      passwordHash,
      role: u.role,
      phone: u.phone,
      area: u.area,
      active: u.active,
      permissions: u.permissions,
    };
    await db.user.upsert({ where: { email: data.email }, update: { passwordHash }, create: data });
  }

  for (const a of seed.announcements) {
    const data = {
      id: a.id,
      title: a.title,
      category: a.category,
      location: a.location,
      affectedArea: a.affectedArea,
      description: a.description,
      status: a.status,
      urgent: a.urgent,
      area: a.area,
      publishedAt: new Date(a.publishedAt),
    };
    await db.announcement.upsert({ where: { id: a.id }, update: {}, create: data });
  }

  for (const a of seed.activities) {
    const data = {
      id: a.id,
      title: a.title,
      location: a.location,
      roads: a.roads,
      description: a.description,
      timeWindow: a.timeWindow,
      status: a.status,
      area: a.area,
      startDate: new Date(a.startDate),
      endDate: new Date(a.endDate),
    };
    await db.activity.upsert({ where: { id: a.id }, update: {}, create: data });
  }

  for (const z of seed.zones) {
    const data = {
      id: z.id,
      name: z.name,
      type: z.type === "road-closure" ? ("road_closure" as const) : z.type,
      area: z.area,
      lat: z.lat,
      lng: z.lng,
      description: z.description,
      startDate: new Date(z.startDate),
      endDate: new Date(z.endDate),
      alternativeRoute: z.alternativeRoute,
      announcements: {
        connect: z.announcementIds
          .filter((id) => seed.announcements.some((a) => a.id === id))
          .map((id) => ({ id })),
      },
    };
    await db.zone.upsert({ where: { id: z.id }, update: {}, create: data });
  }

  for (const s of SAMPLE_STATIONS) {
    const data = {
      id: s.id,
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      status: s.status === "under-construction" ? ("under_construction" as const) : s.status,
      facilities: s.facilities ?? [],
    };
    await db.station.upsert({ where: { id: s.id }, update: {}, create: data });
  }

  for (const [index, f] of FAQS.entries()) {
    const data = {
      sortOrder: index + 1,
      id: f.id,
      category: f.category,
      question: f.question,
      answer: f.answer,
      keywords: f.keywords ?? [],
      linkHref: f.link?.href,
      linkLabel: f.link?.label,
    };
    // Only the order is refreshed, so wording edited later by staff is never overwritten.
    await db.faq.upsert({ where: { id: f.id }, update: { sortOrder: index + 1 }, create: data });
  }

  // Contact directory and emergency numbers shown on the FAQ page.
  for (const [index, d] of DIRECTORY.entries()) {
    const data = {
      id: d.id,
      name: d.name,
      focus: d.focus,
      tone: d.tone,
      person: d.person,
      phone: d.phone,
      email: d.email,
      website: d.website,
      hours: d.hours,
      sample: d.sample ?? false,
      sortOrder: index + 1,
    };
    await db.directoryContact.upsert({ where: { id: d.id }, update: { sortOrder: index + 1 }, create: data });
  }
  for (const [index, e] of EMERGENCY_NUMBERS.entries()) {
    const data = { id: e.id, label: e.label, number: e.number, note: e.note, sortOrder: index + 1 };
    await db.emergencyNumber.upsert({ where: { id: e.id }, update: { sortOrder: index + 1 }, create: data });
  }

  await seedForum(seed.forum, seed.users, passwordHash);

  console.log(
    `Done: ${await db.user.count()} users, ${await db.announcement.count()} announcements, ` +
      `${await db.activity.count()} activities, ${await db.zone.count()} zones, ` +
      `${await db.station.count()} stations, ${await db.faq.count()} FAQs, ` +
      `${await db.directoryContact.count()} contacts, ${await db.emergencyNumber.count()} emergency numbers, ` +
      `${await db.forumPost.count()} discussions.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
