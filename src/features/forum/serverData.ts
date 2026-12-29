// Server-only helpers for the forum actions: permissions, and turning rows into screen data.
import type { Prisma, User as DbUser } from "@/generated/prisma/client";
import type { ForumCategory, ForumPost, ForumReport } from "@/types";

/** Admins, and staff who have been given the "forum" permission. */
export const canModerateForum = (user: DbUser | null) =>
  !!user && (user.role === "admin" || (user.role === "staff" && user.permissions.includes("forum")));

const author = { select: { name: true, role: true } } as const;
const flags = {
  select: { reporterId: true, reason: true, details: true, createdAt: true },
  orderBy: { createdAt: "asc" },
} as const;

/** Photos are left out of the list (names only); a thread loads them separately. */
export const forumInclude = {
  author,
  flags,
  likes: { select: { userId: true } },
  attachments: { select: { id: true, name: true }, orderBy: { id: "asc" } },
  replies: { include: { author, flags }, orderBy: { createdAt: "asc" } },
} satisfies Prisma.ForumPostInclude;

type Row = Prisma.ForumPostGetPayload<{ include: typeof forumInclude }>;

const toReports = (rows: Row["flags"]): ForumReport[] =>
  rows.map((f) => ({
    reason: f.reason,
    details: f.details ?? undefined,
    createdAt: f.createdAt.toISOString(),
  }));

/**
 * Builds what one viewer may see. Report details go to moderators only, reporters are never
 * named, and hidden replies are removed before the data leaves the server.
 */
export function toForumPost(p: Row, viewer: DbUser | null): ForumPost {
  const moderator = canModerateForum(viewer);
  const mine = (list: Row["flags"]) => !!viewer && list.some((f) => f.reporterId === viewer.id);

  return {
    id: p.id,
    title: p.title,
    category: p.category as ForumCategory,
    authorId: p.authorId,
    authorName: p.author.name,
    authorIsTeam: p.author.role !== "community",
    body: p.body,
    createdAt: p.createdAt.toISOString(),
    reported: moderator && p.reported,
    hidden: p.hidden,
    likeCount: p.likes.length,
    likedByMe: !!viewer && p.likes.some((l) => l.userId === viewer.id),
    reportedByMe: mine(p.flags),
    reports: moderator ? toReports(p.flags) : undefined,
    attachments: p.attachments.length
      ? p.attachments.map((a) => ({ id: a.id, name: a.name, dataUrl: "" }))
      : undefined,
    replies: p.replies
      .filter((r) => moderator || !r.hidden)
      .map((r) => ({
        id: r.id,
        authorId: r.authorId,
        authorName: r.author.name,
        body: r.body,
        createdAt: r.createdAt.toISOString(),
        official: r.official,
        reported: moderator && r.reported,
        hidden: r.hidden,
        reportedByMe: mine(r.flags),
        reports: moderator ? toReports(r.flags) : undefined,
      })),
  };
}
