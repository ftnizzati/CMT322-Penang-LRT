// Reads the public dashboard and schedule data from the database (server only).
import { cache } from "react";
import { db } from "@/lib/server/db";
import { formatDate, todayMY } from "@/lib/format";
import type {
  AccessType,
  Activity,
  Announcement,
  Closure,
  UrgentNotice,
  Zone,
} from "@/types";

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Loads everything once per request, however many of the functions below are used. */
const load = cache(async (): Promise<{ announcements: Announcement[]; zones: Zone[]; activities: Activity[] }> => {
  const [announcementRows, zoneRows, activityRows] = await Promise.all([
    // Drafts are never loaded for the public pages.
    db.announcement.findMany({ where: { status: "Published" } }),
    db.zone.findMany({ include: { announcements: { select: { id: true } } } }),
    db.activity.findMany({ orderBy: { startDate: "asc" } }),
  ]);
  const today = todayMY();

  return {
    announcements: announcementRows.map((a) => ({
      ...a,
      category: a.category as Announcement["category"],
      area: a.area ?? undefined,
      publishedAt: a.publishedAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })),
    zones: zoneRows.map((z) => ({
      id: z.id,
      name: z.name,
      type: z.type === "road_closure" ? "road-closure" : z.type,
      area: z.area,
      lat: z.lat,
      lng: z.lng,
      description: z.description,
      startDate: isoDate(z.startDate),
      endDate: isoDate(z.endDate),
      alternativeRoute: z.alternativeRoute ?? undefined,
      announcementIds: z.announcements.map((a) => a.id),
    })),
    activities: activityRows.map((a) => {
      const startDate = isoDate(a.startDate);
      const endDate = isoDate(a.endDate);
      return {
        id: a.id,
        title: a.title,
        location: a.location,
        roads: a.roads,
        description: a.description,
        startDate,
        endDate,
        timeWindow: a.timeWindow,
        // Worked out from the dates, so it stays right without anyone editing the row.
        status: activityStatus(startDate, endDate, today),
        area: a.area ?? ACTIVITY_AREA[a.id],
      };
    }),
  };
});

// Areas for the sample activities, whose rows were saved without one.
const ACTIVITY_AREA: Record<string, string> = {
  ac1: "George Town",
  ac2: "Jelutong",
  ac3: "Sungai Nibong",
  ac4: "Gelugor",
  ac5: "Macallum Street",
  ac6: "Bayan Lepas",
  ac7: "Queensbay",
};

function toAccessType(type: Zone["type"]): AccessType | undefined {
  switch (type) {
    case "road-closure":
      return "road";
    case "pedestrian":
    case "business":
      return type;
    case "construction":
      return undefined;
  }
}

function activityStatus(start: string, end: string, today: string): Activity["status"] {
  if (today < start) return "Upcoming";
  if (today > end) return "Completed";
  return "Ongoing";
}

// Project-wide schedule updates apply everywhere; everything else belongs to the
// area of the zone that references it.
function announcementArea(item: Announcement, zones: Zone[]): string | undefined {
  if (item.area) return item.area;
  if (item.category === "Construction Schedule") return undefined;
  return zones.find((z) => z.announcementIds.includes(item.id))?.area;
}

export async function getClosures(): Promise<Closure[]> {
  const { zones, announcements } = await load();
  const today = todayMY();

  return zones.flatMap((zone) => {
    const type = toAccessType(zone.type);
    if (type === undefined || zone.endDate < today) return [];

    const closure: Closure = {
      id: zone.id,
      title: zone.name,
      area: zone.area,
      type,
      status: zone.startDate > today ? "upcoming" : "ongoing",
      lat: zone.lat,
      lng: zone.lng,
      startDate: zone.startDate,
      endDate: zone.endDate,
      alternative: zone.alternativeRoute,
      urgent: announcements.some((a) => a.urgent && zone.announcementIds.includes(a.id)),
    };
    return [closure];
  });
}

/** Every area with a zone that has not ended, for the area filter. */
export async function getAreas(): Promise<string[]> {
  const today = todayMY();
  const { zones } = await load();
  const areas = zones.filter((z) => z.endDate >= today).map((z) => z.area);
  return Array.from(new Set(areas)).sort();
}

// Closure-type notices stop being useful once every zone they describe has ended.
// General announcements and schedule updates are not tied to a closure, so they never expire.
const EXPIRING_CATEGORIES: Announcement["category"][] = [
  "Road Closure",
  "Pedestrian Access",
  "Business Access",
];

function isExpired(item: Announcement, zones: Zone[], today: string): boolean {
  if (!EXPIRING_CATEGORIES.includes(item.category)) return false;
  const linked = zones.filter((z) => z.announcementIds.includes(item.id));
  if (linked.length === 0) return false; // nothing to expire against
  return linked.every((z) => z.endDate < today);
}

export async function getAnnouncements(
  { includeExpired = false }: { includeExpired?: boolean } = {},
): Promise<Announcement[]> {
  const { announcements, zones } = await load();
  const today = todayMY();

  return announcements
    .filter((a) => includeExpired || !isExpired(a, zones, today))
    .map((a) => ({ ...a, area: announcementArea(a, zones) }))
    .sort(
      (a, b) =>
        Number(b.urgent) - Number(a.urgent) || b.updatedAt.localeCompare(a.updatedAt),
    );
}

const ZONE_CATEGORY: Record<AccessType, Announcement["category"]> = {
  road: "Road Closure",
  pedestrian: "Pedestrian Access",
  business: "Business Access",
};

// Zones that start further ahead than this are not news yet.
const UPCOMING_WINDOW_DAYS = 7;

/** Staff-published notices plus current closures that have no notice yet. */
export async function getLatestUpdates(): Promise<Announcement[]> {
  const { zones } = await load();
  const today = todayMY();
  const published = await getAnnouncements(); // published only, expired removed

  const covered = new Set(
    published.flatMap((a) =>
      zones.filter((z) => z.announcementIds.includes(a.id)).map((z) => z.id),
    ),
  );

  const windowEnd = new Date(Date.parse(today) + UPCOMING_WINDOW_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const fromZones: Announcement[] = zones.flatMap((z) => {
    const type = toAccessType(z.type);
    if (type === undefined) return []; // construction-only zones are not public closures
    if (covered.has(z.id)) return []; // staff already wrote a notice
    if (z.endDate < today || z.startDate > windowEnd) return [];

    const started = z.startDate <= today;
    const stamp = `${started ? z.startDate : today}T00:00:00+08:00`;
    const item: Announcement = {
      id: `zone-${z.id}`,
      title: z.name,
      category: ZONE_CATEGORY[type],
      location: z.name,
      affectedArea: z.area,
      description: [
        z.description,
        started ? `In place until ${formatDate(z.endDate)}.` : `Starts ${formatDate(z.startDate)}.`,
        z.alternativeRoute,
      ]
        .filter(Boolean)
        .join(" "),
      publishedAt: stamp,
      updatedAt: stamp,
      status: "Published",
      urgent: false,
      area: z.area,
    };
    return [item];
  });

  return [...published, ...fromZones].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
}

export async function getActivities(): Promise<Activity[]> {
  return (await load()).activities;
}

export async function getZones(): Promise<Zone[]> {
  return (await load()).zones;
}

export async function getUrgentNotices(): Promise<UrgentNotice[]> {
  const { announcements, zones } = await load();
  const today = todayMY();

  return announcements
    .filter((a) => a.urgent)
    .flatMap((a) => {
      const linked = zones.filter((z) => z.announcementIds.includes(a.id));
      const zone = linked.find((z) => z.type === "road-closure") ?? linked[0];
      if (zone && zone.endDate < today) return [];

      const active = !zone || zone.startDate <= today;
      const when = !zone
        ? "See the notice for dates"
        : active
          ? `Active now, until ${formatDate(zone.endDate)}`
          : `Starts ${formatDate(zone.startDate)}, until ${formatDate(zone.endDate)}`;

      const notice: UrgentNotice = {
        id: a.id,
        title: a.title,
        location: a.location,
        area: zone?.area,
        when,
        active,
        alternative: zone?.alternativeRoute,
      };
      return [notice];
    });
}
