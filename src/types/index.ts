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

export type AnnouncementCategory =
  | "Road Closure"
  | "Pedestrian Access"
  | "Business Access"
  | "Construction Schedule"
  | "General Announcement";

export type Announcement = {
  id: string;
  title: string;
  category: AnnouncementCategory;
  location: string;
  affectedArea: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  status: "Published" | "Draft";
  urgent: boolean;
  /** Neighbourhood used by the area filter. Omitted = project-wide. */
  area?: string;
};

export type Activity = {
  id: string;
  title: string;
  location: string;
  roads: string;
  description: string;
  startDate: string;
  endDate: string;
  status: "Ongoing" | "Upcoming" | "Completed";
  timeWindow: string;
  /** Neighbourhood used by the area filter. Omitted = project-wide. */
  area?: string;
};

/** An urgent announcement joined with its closure zone, ready to show on the homepage. */
export type UrgentNotice = {
  id: string;
  title: string;
  location: string;
  area?: string;
  when: string;
  active: boolean;
  alternative?: string;
};

export type ZoneType = "road-closure" | "pedestrian" | "business" | "construction";

export type Zone = {
  id: string;
  name: string;
  type: ZoneType;
  area: string;
  lat: number;
  lng: number;
  description: string;
  startDate: string;
  endDate: string;
  alternativeRoute?: string;
  announcementIds: string[];
};

export type UserRole = "community" | "staff" | "admin";
export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone?: string;
  area: string;
  active: boolean;
  createdAt: string;
};

export type ForumReply = {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
  official: boolean;
  reported: boolean;
  hidden: boolean;
};

export type ForumPost = {
  id: string;
  title: string;
  category: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
  reported: boolean;
  hidden: boolean;
  replies: ForumReply[];
};

export type FeedbackStatus = "Received" | "Under Review" | "In Progress" | "Resolved";

export type FeedbackTimelineEntry = {
  id: string;
  type: "submitted" | "assigned" | "status" | "response";
  at: string;
  by: string;
  status?: FeedbackStatus;
  message?: string;
};

export type Feedback = {
  ref: string;
  userId: string;
  userName: string;
  title: string;
  category: string;
  location: string;
  description: string;
  incidentDate: string;
  submittedAt: string;
  status: FeedbackStatus;
  assignedTo?: string;
  unreadByUser: boolean;
  timeline: FeedbackTimelineEntry[];
};

export interface AppState {
  version: number;
  users: User[];
  announcements: Announcement[];
  activities: Activity[];
  zones: Zone[];
  forum: ForumPost[];
  feedback: Feedback[];
  feedbackSeq: number;
  currentUserId: string | null;
}
