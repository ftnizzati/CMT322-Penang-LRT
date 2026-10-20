import { mockClosures, mockAnnouncements, mockActivities } from "./mockData";
import { Closure, Announcement, Activity } from "@/types";

export async function getClosures(): Promise<Closure[]> {
  return mockClosures; // later: Supabase query
}
export async function getAnnouncements(): Promise<Announcement[]> {
  return mockAnnouncements;
}
export async function getActivities(): Promise<Activity[]> {
  return mockActivities;
}