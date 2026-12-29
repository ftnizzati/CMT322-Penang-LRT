"use server";

import { getActivities, getZones } from "@/lib/data";

/** Public schedule page data: activities with their current status, and the map zones they link to. */
export async function getScheduleAction() {
  const [activities, zones] = await Promise.all([getActivities(), getZones()]);
  return { activities, zones };
}
