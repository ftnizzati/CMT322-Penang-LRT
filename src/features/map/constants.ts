import type { ZoneType } from "@/types";

export const REPORT_TYPES: readonly ZoneType[] = ["road-closure", "construction", "pedestrian", "business"];
export const REPORT_IMPACTS = ["full", "partial", "unknown"] as const;

export const REPORT_LIMITS = {
  roadMin: 3,
  roadMax: 100,
  areaMax: 80,
  descMin: 15,
  descMax: 400,
  altMax: 200,
  remarkMin: 5,
  remarkMax: 300,
} as const;

/** New reports allowed per account within the time window (counted in the database). */
export const REPORT_RATE_LIMIT = { count: 5, minutes: 60 } as const;

/** A report pin must fall inside this box (roughly Penang island and Seberang Perai). */
export const MAP_BOUNDS = { minLat: 5.1, maxLat: 5.6, minLng: 100.1, maxLng: 100.6 } as const;