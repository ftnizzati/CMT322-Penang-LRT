import type { ZoneType } from "@/types";

export type Impact = "full" | "partial" | "unknown";
export type Vote = "confirm" | "dispute";
export type ReportStatus = "pending" | "verified" | "disputed" | "approved" | "rejected";
export type ViewerRole = "guest" | "user" | "admin";

export type AdminReview = {
  decision: "approved" | "rejected";
  remark: string;
  by: string;
  at: string;
};

/** Vote totals only: who voted is never sent to the browser. `mine` is the viewer's own vote. */
export type VoteSummary = { confirm: number; dispute: number; mine?: Vote };

export type Report = {
  id: string;
  type: ZoneType;
  roadName: string;
  area: string;
  lat: number;
  lng: number;
  impact: Impact;
  description: string; // the community remark
  observedOn: string;
  expectedEnd?: string;
  alternativeRoute?: string;
  photo?: string; // a link the browser can show
  authorId: string;
  authorName: string;
  createdAt: string;
  votes: VoteSummary;
  adminReview?: AdminReview; // the official remark
};

/** True votes needed before a report counts as verified. */
export const VERIFY_THRESHOLD = 10;

export const tally = (r: Report) => ({ confirm: r.votes.confirm, dispute: r.votes.dispute });

export function reportStatus(r: Report): ReportStatus {
  if (r.adminReview) return r.adminReview.decision;
  const { confirm, dispute } = tally(r);
  if (confirm >= VERIFY_THRESHOLD && confirm > dispute) return "verified";
  if (dispute >= VERIFY_THRESHOLD && dispute > confirm) return "disputed";
  return "pending";
}

export function canSee(r: Report, role: ViewerRole, viewerId?: string) {
  const s = reportStatus(r);
  if (role === "admin") return true;
  // A rejected report is visible only to staff and to the person who wrote it.
  if (s === "rejected") return role === "user" && !!viewerId && r.authorId === viewerId;
  if (role === "user") return true;
  return s === "approved"; // guests: only reports staff have approved
}