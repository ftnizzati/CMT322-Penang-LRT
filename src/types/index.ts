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
};

export type Announcement = {
  id: string;
  title: string;
  category: "Road closure" | "Pedestrian" | "Business" | "General";
  area: string;
  date: string;
};

export type Activity = {
  id: string;
  title: string;
  area: string;
  startDate: string;
  endDate: string;
};