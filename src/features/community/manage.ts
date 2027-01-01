"use server";

// Staff changes to the construction schedule and road closures. Both are shown on the
// public home and schedule pages, so they are saved in the database.
import { db } from "@/lib/server/db";
import { getSessionUser } from "@/lib/server/session";

type Result = { ok: true } | { ok: false; error: string };

export type ActivityInput = {
  title: string;
  location: string;
  roads: string;
  description: string;
  startDate: string;
  endDate: string;
  timeWindow: string;
};

export type ClosureInput = {
  name: string;
  area: string;
  description: string;
  startDate: string;
  endDate: string;
  alternativeRoute: string;
  lat: number;
  lng: number;
};

const fail = (error: string): Result => ({ ok: false, error });
const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** The signed-in admin, or staff member with this permission. Otherwise null. */
async function allowedUser(permission: "schedules" | "closures") {
  const user = await getSessionUser();
  if (user?.role === "admin") return user;
  return user?.role === "staff" && user.permissions.includes(permission) ? user : null;
}

/** Reads "YYYY-MM-DD". Returns null for anything else, including dates such as 2027-02-31. */
function toDate(value: unknown): Date | null {
  const day = text(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(`${day}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day) ? date : null;
}

const NOT_ALLOWED = "You are not allowed to do this.";
const TOO_LONG = "One of the fields is too long.";

/** Adds an activity, or changes an existing one when `id` is given. */
export async function saveActivityAction(id: string | null, input: ActivityInput): Promise<Result> {
  const user = await allowedUser("schedules");
  if (!user) return fail(NOT_ALLOWED);

  const title = text(input?.title);
  const location = text(input?.location);
  const roads = text(input?.roads);
  const description = text(input?.description);
  const timeWindow = text(input?.timeWindow);
  const startDate = toDate(input?.startDate);
  const endDate = toDate(input?.endDate);

  if (!title || !location || !startDate || !endDate) return fail("Please complete all required fields.");
  if (endDate < startDate) return fail("The end date cannot be before the start date.");
  if ([title, location, roads, timeWindow].some((v) => v.length > 200) || description.length > 2000) return fail(TOO_LONG);

  // The pages work the status out from the dates. The stored value only fills the required column.
  const now = new Date();
  const status = now < startDate ? "Upcoming" : now.getTime() >= endDate.getTime() + 86_400_000 ? "Completed" : "Ongoing";
  const data = { title, location, roads, description, timeWindow, startDate, endDate, status, lastUpdatedById: user.id };

  if (id === null) {
    await db.activity.create({ data });
    return { ok: true };
  }
  const { count } = await db.activity.updateMany({ where: { id: text(id) }, data });
  return count ? { ok: true } : fail("This schedule no longer exists.");
}

export async function deleteActivityAction(id: string): Promise<Result> {
  if (!(await allowedUser("schedules"))) return fail(NOT_ALLOWED);
  const { count } = await db.activity.deleteMany({ where: { id: text(id) } });
  return count ? { ok: true } : fail("This schedule no longer exists.");
}

/** Adds a road closure, or changes an existing one when `id` is given. */
export async function saveClosureAction(id: string | null, input: ClosureInput): Promise<Result> {
  if (!(await allowedUser("closures"))) return fail(NOT_ALLOWED);

  const name = text(input?.name);
  const area = text(input?.area);
  const description = text(input?.description);
  const alternativeRoute = text(input?.alternativeRoute);
  const startDate = toDate(input?.startDate);
  const endDate = toDate(input?.endDate);
  const { lat, lng } = input ?? {};

  if (!name || !area || !startDate || !endDate) return fail("Please complete all required fields.");
  if (endDate < startDate) return fail("The end date cannot be before the start date.");
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) {
    return fail("Enter a valid latitude and longitude.");
  }
  if (name.length > 200 || area.length > 100 || alternativeRoute.length > 500 || description.length > 2000) return fail(TOO_LONG);

  const data = { name, area, description, startDate, endDate, lat, lng, alternativeRoute: alternativeRoute || null };
  if (id === null) {
    await db.zone.create({ data: { ...data, type: "road_closure" } });
    return { ok: true };
  }
  const { count } = await db.zone.updateMany({ where: { id: text(id), type: "road_closure" }, data });
  return count ? { ok: true } : fail("This road closure no longer exists.");
}

export async function deleteClosureAction(id: string): Promise<Result> {
  if (!(await allowedUser("closures"))) return fail(NOT_ALLOWED);
  const { count } = await db.zone.deleteMany({ where: { id: text(id), type: "road_closure" } });
  return count ? { ok: true } : fail("This road closure no longer exists.");
}
