export type AccessType = "road" | "pedestrian" | "business";
export type Status = "ongoing" | "upcoming";

export type Closure = {
  id: string;
  title: string;
  area: string;
  type: AccessType;
  status: Status;
  lat: number;
  lng: number;
  startDate: string; // "2026-10-16"
  endDate: string;
  alternative?: string;
  urgent: boolean;
};

export type Announcement = {
  id: string;
  title: string;
  category: "Road Closure" | "Pedestrian Access" | "Business Access" |  "Construction Schedule" | "General Announcement";
  affectedArea: string;
  publishedAt: string;
};

export type Activity = {
  id: string;
  title: string;
  area: string;
  startDate: string;
  endDate: string;
  status: "Ongoing" | "Upcoming" | "Completed";
  timeWindow: string;
};

export interface AppState {
  version: number
  users: User[]
  announcements: Announcement[]
  activities: Activity[]
  closures: Closure[]
  feedbackSeq: number
  currentUserId: string | null
}