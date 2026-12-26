// Server-only helpers shared by the complaint actions and the CSV export.
import type { Prisma, User as DbUser } from "@/generated/prisma/client";
import type { Feedback, FeedbackCategory, FeedbackStatus } from "@/types";

export const canManageComplaints = (user: DbUser) =>
  user.role === "admin" || (user.role === "staff" && user.permissions.includes("complaints"));

export const complaintInclude = {
  user: { select: { name: true } },
  attachments: { select: { id: true, name: true } },
  timeline: { include: { by: { select: { name: true } } }, orderBy: { at: "asc" } },
} satisfies Prisma.ComplaintInclude;

const fromDbStatus = {
  Received: "Received",
  UnderReview: "Under Review",
  InProgress: "In Progress",
  Resolved: "Resolved",
} as const satisfies Record<string, FeedbackStatus>;

/** Turns a database row into the shape the screens already use. */
export function toFeedback(c: Prisma.ComplaintGetPayload<{ include: typeof complaintInclude }>): Feedback {
  return {
    ref: c.ref ?? "",
    userId: c.userId,
    userName: c.user.name,
    title: c.title,
    category: c.category as FeedbackCategory,
    location: c.location,
    description: c.description,
    incidentDate: c.incidentDate.toISOString().slice(0, 10),
    submittedAt: c.submittedAt.toISOString(),
    status: fromDbStatus[c.status],
    assignedTo: c.assignedToId ?? undefined,
    unreadByUser: c.unreadByUser,
    contactEmail: c.contactEmail ?? undefined,
    contactPhone: c.contactPhone ?? undefined,
    attachments: c.attachments.length
      ? c.attachments.map((a) => ({ id: a.id, name: a.name, dataUrl: "" }))
      : undefined,
    timeline: c.timeline.map((e) => ({
      id: e.id,
      type: e.type,
      at: e.at.toISOString(),
      by: e.by.name,
      status: e.status ? fromDbStatus[e.status] : undefined,
      message: e.message ?? undefined,
    })),
  };
}
