import type { ForumCategory, ForumReportReason } from "@/types";

export const FORUM_CATEGORIES: { value: ForumCategory; hint: string }[] = [
  { value: "Traffic & Routes", hint: "Diversions, detours and travel times" },
  { value: "Local Businesses", hint: "Customer access, parking and trade" },
  { value: "Noise & Environment", hint: "Noise, dust and working hours" },
  { value: "Safety", hint: "Walkways, crossings and accessibility" },
  { value: "General Discussion", hint: "Anything else about the project" },
];

export const FORUM_LIMITS = { titleMin: 5, titleMax: 120, bodyMin: 10, bodyMax: 2000 } as const;

export const REPORT_REASONS: { value: ForumReportReason; label: string }[] = [
  { value: "spam", label: "Spam or advertising" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "harassment", label: "Harassment or offensive content" },
  { value: "misleading", label: "Misleading information" },
  { value: "other", label: "Other" },
];

export const REPORT_DETAILS_MAX = 500;

export const FORUM_IMAGE_LIMITS = {
  count: 4,
  maxBytes: 5 * 1024 * 1024, // per original file
  maxEncodedChars: 900_000, // per compressed image; four of them stay under the 4 MB request limit
  nameMax: 100,
} as const;

/** New posts and replies allowed per account within the time window (counted in the database). */
export const FORUM_RATE_LIMITS = {
  posts: { count: 5, minutes: 60 },
  replies: { count: 10, minutes: 10 },
} as const;
