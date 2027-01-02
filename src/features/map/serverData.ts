// Server-only helpers for the map actions: permissions, and turning database rows into screen data.
import type { Prisma, User as DbUser } from "@/generated/prisma/client";
import type { ZoneType as DbZoneType } from "@/generated/prisma/enums";
import { evidenceUrl } from "@/lib/server/cloudinary";
import type { ZoneType } from "@/types";
import type { Report, ViewerRole } from "./reportRules";

/** The database writes road_closure; the map code writes road-closure. */
export const TYPE_FROM_DB: Record<DbZoneType, ZoneType> = {
  road_closure: "road-closure",
  pedestrian: "pedestrian",
  business: "business",
  construction: "construction",
};
export const TYPE_TO_DB: Record<ZoneType, DbZoneType> = {
  "road-closure": "road_closure",
  pedestrian: "pedestrian",
  business: "business",
  construction: "construction",
};

/** Admins and staff can review community reports. */
export const canReviewReports = (user: DbUser | null) =>
  !!user && (user.role === "admin" || user.role === "staff");

export const viewerRole = (user: DbUser | null): ViewerRole =>
  !user ? "guest" : canReviewReports(user) ? "admin" : "user";

/** Which reports this viewer may receive. The rule is applied in the database query itself. */
export function reportWhere(role: ViewerRole, userId?: string): Prisma.CommunityReportWhereInput {
  if (role === "admin") return {};
  if (role === "user") {
    // Open and approved reports, plus the user's own (even rejected, so they can read the reason).
    return { OR: [{ decision: null }, { decision: "approved" }, ...(userId ? [{ authorId: userId }] : [])] };
  }
  return { decision: "approved" };
}

export const reportInclude = {
  author: { select: { name: true } },
  reviewedBy: { select: { name: true } },
  votes: { select: { userId: true, vote: true } },
} satisfies Prisma.CommunityReportInclude;

type Row = Prisma.CommunityReportGetPayload<{ include: typeof reportInclude }>;

const day = (d: Date) => d.toISOString().slice(0, 10);

/** The stored photo is a Cloudinary file id; the server turns it into a link it has signed. */
function photoLink(stored: string | null): string | undefined {
  if (!stored) return undefined;
  if (/^(https?:|data:)/.test(stored)) return stored;
  return evidenceUrl(stored) || undefined;
}

export function toReport(r: Row, viewer: DbUser | null): Report {
  return {
    id: r.id,
    type: TYPE_FROM_DB[r.type],
    roadName: r.roadName,
    area: r.area,
    lat: r.lat,
    lng: r.lng,
    impact: r.impact,
    description: r.description,
    observedOn: day(r.observedOn),
    expectedEnd: r.expectedEnd ? day(r.expectedEnd) : undefined,
    alternativeRoute: r.alternativeRoute ?? undefined,
    photo: photoLink(r.photo),
    authorId: r.authorId,
    authorName: r.author.name,
    createdAt: r.createdAt.toISOString(),
    votes: {
      confirm: r.votes.filter((v) => v.vote === "confirm").length,
      dispute: r.votes.filter((v) => v.vote === "dispute").length,
      mine: viewer ? r.votes.find((v) => v.userId === viewer.id)?.vote : undefined,
    },
    adminReview: r.decision
      ? {
          decision: r.decision,
          remark: r.remark ?? "",
          by: r.reviewedBy?.name ?? "Admin",
          at: (r.reviewedAt ?? r.createdAt).toISOString(),
        }
      : undefined,
  };
}