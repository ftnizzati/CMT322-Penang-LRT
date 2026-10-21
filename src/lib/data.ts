import { createSeed } from "@/lib/mockData";
import type { AccessType, Closure, Announcement, Activity } from "@/types";

type SeedZone = {
  id: string;
  name: string;
  type: "road-closure" | "pedestrian" | "business" | "construction";
  area: string;
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
  alternativeRoute?: string;
};

function isSeedZone(value: unknown): value is SeedZone {
  if (typeof value !== "object" || value === null) return false;

  const zone = value as Record<string, unknown>;
  return (
    typeof zone.id === "string" &&
    typeof zone.name === "string" &&
    (zone.type === "road-closure" ||
      zone.type === "pedestrian" ||
      zone.type === "business" ||
      zone.type === "construction") &&
    typeof zone.area === "string" &&
    typeof zone.lat === "number" &&
    typeof zone.lng === "number" &&
    typeof zone.startDate === "string" &&
    typeof zone.endDate === "string" &&
    (zone.alternativeRoute === undefined || typeof zone.alternativeRoute === "string")
  );
}

function toAccessType(type: SeedZone["type"]): AccessType | undefined {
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

export async function getClosures(): Promise<Closure[]> {
  const seed: unknown = createSeed();
  if (typeof seed !== "object" || seed === null || !("zones" in seed) || !Array.isArray(seed.zones)) {
    throw new Error("Seed data is missing its zones list.");
  }

  const zones = seed.zones as unknown[];
  if (!zones.every(isSeedZone)) {
    throw new Error("Seed data contains an invalid zone.");
  }

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return zones.flatMap((zone) => {
    const type = toAccessType(zone.type);
    if (type === undefined || zone.endDate < todayString) return [];

    return [{
      id: zone.id,
      title: zone.name,
      area: zone.area,
      type,
      status: zone.startDate > todayString ? "upcoming" : "ongoing",
      lat: zone.lat,
      lng: zone.lng,
      startDate: zone.startDate,
      endDate: zone.endDate,
      alternative: zone.alternativeRoute,
    }];
  });
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const data = createSeed();
  return data.announcements;
}

export async function getActivities(): Promise<Activity[]> {
  const data = createSeed();
  return data.activities;
}