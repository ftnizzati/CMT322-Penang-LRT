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

export type AnnouncementMedia = {
  url: string;
  name: string;
  type: "image" | "file";
};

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
  /** Optional attachments shown under the announcement details. */
  media?: AnnouncementMedia[];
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

export type StationStatus = "open" | "under-construction" | "planned";

export type Station = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  status: StationStatus;
  facilities?: string[];
};

export type UserRole = "community" | "staff" | "admin";
export type Permission =
  | "announcements"
  | "complaints"
  | "forum"
  | "schedules"
  | "closures"
  | "stations"
  | "feedback"
  | "users";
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
  permissions: Permission[];
};

export type ForumReportReason = "spam" | "inappropriate" | "harassment" | "misleading" | "other";

/** One member's report of a discussion or reply. The reporter is not named. */
export type ForumReport = {
  reason: ForumReportReason;
  details?: string;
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
  reportedByMe?: boolean;
  /** Sent to moderators only. */
  reports?: ForumReport[];
};

export type ForumPost = {
  id: string;
  title: string;
  category: ForumCategory;
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
  reported: boolean;
  hidden: boolean;
  replies: ForumReply[];
  /** Optional photos (compressed JPEG data URLs). */
  attachments?: FeedbackAttachment[];
  authorIsTeam?: boolean;
  likeCount?: number;
  likedByMe?: boolean;
  reportedByMe?: boolean;
  /** Sent to moderators only. */
  reports?: ForumReport[];
};

export type FeedbackStatus = "Received" | "Under Review" | "In Progress" | "Resolved";

export type FeedbackTimelineEntry = {
  id: string;
  type: "submitted" | "assigned" | "status" | "response" | "followup";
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
  category: FeedbackCategory;
  location: string;
  description: string;
  incidentDate: string;
  submittedAt: string;
  status: FeedbackStatus;
  assignedTo?: string;
  unreadByUser: boolean;
  timeline: FeedbackTimelineEntry[];
  contactEmail?: string;
  contactPhone?: string;
  attachments?: FeedbackAttachment[];
};

// ---- Complaint (Module 3) and forum helper types ----
export type Role = UserRole;
export type SessionUser = Omit<User, "passwordHash">;
export type FeedbackCategory =
  | "Construction Noise"
  | "Safety Concern"
  | "Road Closure"
  | "Pedestrian Access"
  | "Business Access"
  | "Dust & Cleanliness"
  | "Construction Schedule"
  | "Other";
// `dataUrl` is the address of the picture (a Cloudinary link, or old photos saved as data).
// `publicId` is the Cloudinary file id, set once the photo has been uploaded.
export type FeedbackAttachment = { id: string; name: string; dataUrl: string; publicId?: string };
export type TimelineEvent = FeedbackTimelineEntry;
export type TimelineEventType = FeedbackTimelineEntry["type"];
export type ForumCategory =
  | "Traffic & Routes"
  | "Local Businesses"
  | "Noise & Environment"
  | "Safety"
  | "General Discussion";

export interface AppState {
  version: number;
  users: User[];
  announcements: Announcement[];
  activities: Activity[];
  zones: Zone[];
  stations: Station[];
  closures: Closure[];
  forum: ForumPost[];
  feedback: Feedback[];
  feedbackSeq: number;
  currentUserId: string | null;
}
