"use server";

import { db } from "@/lib/server/db";
import { getSessionUser } from "@/lib/server/session";
import type { Announcement } from "@/types";

const CATEGORIES = [
  "Road Closure",
  "Construction Schedule",
  "Business Access",
  "Pedestrian Access",
  "General Announcement",
];

export async function createAnnouncement(input: {
  title: string;
  category: string;
  location: string;
  affectedArea: string;
  description: string;
  status: string;
  urgent: boolean;
}) {
  // 1. Who is asking?
  const user = await getSessionUser();
  const allowed =
    user?.role === "admin" ||
    (user?.role === "staff" && user.permissions.includes("announcements"));
  if (!allowed) return { ok: false, error: "You are not allowed to do this." };

  // 2. Is the data valid?
  const title = String(input.title).trim();
  const location = String(input.location).trim();
  const affectedArea = String(input.affectedArea).trim();
  const description = String(input.description).trim();
  if (title.length < 5 || title.length > 150) {
    return { ok: false, error: "The title must be 5 to 150 characters." };
  }
  if (!location || !affectedArea || !description) {
    return { ok: false, error: "Please fill in all the fields." };
  }
  if (!CATEGORIES.includes(input.category)) {
    return { ok: false, error: "Choose a category." };
  }

  // 3. Save it.
  await db.announcement.create({
    data: {
      title,
      category: input.category,
      location,
      affectedArea,
      description,
      status: input.status === "Published" ? "Published" : "Draft",
      urgent: input.urgent === true,
    },
  });
  return { ok: true, error: "" };
}

/** Published announcements for the public pages. Drafts are never returned. */
export async function getPublishedAnnouncements(): Promise<Announcement[]> {
  const rows = await db.announcement.findMany({
    where: { status: "Published" },
    orderBy: { publishedAt: "desc" },
  });

  return rows.map((row) => ({
    ...row,
    category: row.category as Announcement["category"],
    area: row.area ?? undefined,
    publishedAt: row.publishedAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function getAdminAnnouncements(): Promise<Announcement[]> {
  const user = await getSessionUser();
  const allowed =
    user?.role === "admin" ||
    (user?.role === "staff" && user.permissions.includes("announcements"));
  if (!allowed) return [];

  const rows = await db.announcement.findMany({
    orderBy: { updatedAt: "desc" },   // newest first
  });

  return rows.map((row) => ({
    ...row,
    category: row.category as Announcement["category"],
    area: row.area ?? undefined,
    publishedAt: row.publishedAt.toISOString(), // date -> text
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function updateAnnouncement(id: string, input: {
  title: string;
  category: string;
  location: string;
  affectedArea: string;
  description: string;
  status: string;
  urgent: boolean;
}) {
  const user = await getSessionUser();
  const allowed =
    user?.role === "admin" ||
    (user?.role === "staff" && user.permissions.includes("announcements"));
  if (!allowed) return { ok: false, error: "You are not allowed to do this." };

  const title = input.title.trim();
  if (title.length < 5 || title.length > 150) {
    return { ok: false, error: "The title must be 5 to 150 characters." };
  }
  if (!input.location.trim() || !input.affectedArea.trim() || !input.description.trim()) {
    return { ok: false, error: "Please fill in all the fields." };
  }
  if (!CATEGORIES.includes(input.category)) {
    return { ok: false, error: "Choose a category." };
  }

  await db.announcement.update({
    where: { id },                     // which row
    data: {                            // what changes
      title,
      category: input.category,
      location: input.location.trim(),
      affectedArea: input.affectedArea.trim(),
      description: input.description.trim(),
      status: input.status === "Published" ? "Published" : "Draft",
      urgent: input.urgent === true,
    },
  });
  return { ok: true, error: "" };
}