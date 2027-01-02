import { todayMY } from "@/lib/format";
import type { ZoneType } from "@/types";
import { MAP_BOUNDS, REPORT_IMPACTS, REPORT_LIMITS, REPORT_TYPES } from "./constants";
import type { Impact } from "./reportRules";

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

export type ReportInput = {
  type: ZoneType;
  roadName: string;
  area: string;
  lat: number;
  lng: number;
  impact: Impact;
  description: string;
  observedOn: string; // YYYY-MM-DD
  expectedEnd?: string;
  alternativeRoute?: string;
  /** Cloudinary file id of the photo (the browser has already uploaded it). */
  photoId?: string;
};

export const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
const fail = (error: string) => ({ ok: false as const, error });
const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

/** The real check. The screens check too, but only this one can be trusted. */
export function checkReport(input: ReportInput): Result<ReportInput> {
  const type = text(input?.type) as ZoneType;
  if (!REPORT_TYPES.includes(type)) return fail("Choose what kind of report this is.");

  const roadName = text(input.roadName);
  if (roadName.length < REPORT_LIMITS.roadMin || roadName.length > REPORT_LIMITS.roadMax) {
    return fail(`The road or place name must be ${REPORT_LIMITS.roadMin} to ${REPORT_LIMITS.roadMax} characters.`);
  }

  const { lat, lng } = input;
  if (typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return fail("Pick the location on the map.");
  }
  if (lat < MAP_BOUNDS.minLat || lat > MAP_BOUNDS.maxLat || lng < MAP_BOUNDS.minLng || lng > MAP_BOUNDS.maxLng) {
    return fail("This pin is outside the Mutiara Line area.");
  }

  if (!REPORT_IMPACTS.includes(input.impact)) return fail("Say how much of the road is blocked.");

  const description = text(input.description);
  if (description.length < REPORT_LIMITS.descMin || description.length > REPORT_LIMITS.descMax) {
    return fail(`Describe what you saw in ${REPORT_LIMITS.descMin} to ${REPORT_LIMITS.descMax} characters.`);
  }

  const observedOn = text(input.observedOn);
  if (!isDay(observedOn)) return fail("Enter the date you saw it.");
  if (observedOn > todayMY()) return fail("The date cannot be in the future.");

  const expectedEnd = text(input.expectedEnd);
  if (expectedEnd && (!isDay(expectedEnd) || expectedEnd < observedOn)) {
    return fail("The expected end date must be on or after the date you saw it.");
  }

  return {
    ok: true,
    data: {
      type,
      roadName,
      area: text(input.area).slice(0, REPORT_LIMITS.areaMax),
      lat,
      lng,
      impact: input.impact,
      description,
      observedOn,
      expectedEnd: expectedEnd || undefined,
      alternativeRoute: text(input.alternativeRoute).slice(0, REPORT_LIMITS.altMax) || undefined,
      photoId: text(input.photoId).slice(0, 200) || undefined,
    },
  };
}

export function checkReview(decision: unknown, remark: unknown): Result<{ decision: "approved" | "rejected"; remark: string }> {
  if (decision !== "approved" && decision !== "rejected") return fail("Choose approve or reject.");
  const note = text(remark);
  if (note.length > REPORT_LIMITS.remarkMax) return fail(`The remark can be up to ${REPORT_LIMITS.remarkMax} characters.`);
  if (decision === "rejected" && note.length < REPORT_LIMITS.remarkMin) {
    return fail("Add a short reason so the reporter understands.");
  }
  return { ok: true, data: { decision, remark: note } };
}