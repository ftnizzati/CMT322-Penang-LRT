"use server";

// Forum data lives in the database. Who is asking always comes from the session cookie,
// never from the browser, and everything sent in is checked again here.
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/server/db";
import { getSessionUser } from "@/lib/server/session";
import type { FeedbackAttachment, ForumPost } from "@/types";
import { FORUM_RATE_LIMITS } from "./constants";
import { canModerateForum, forumInclude, toForumPost } from "./serverData";
import { checkPhotos, checkPost, checkReply, checkReport, text, type PostInput, type ReportInput } from "./validation";

type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };

const fail = (error: string) => ({ ok: false as const, error });
const done = { ok: true as const, data: undefined };
const LOGIN = "Log in to take part in the forum.";
const NOT_ALLOWED = "Only forum moderators can do this.";
const GONE = "This discussion no longer exists.";
const REPLY_GONE = "This reply no longer exists.";
const TOO_FAST = "You are posting too quickly. Please wait a few minutes and try again.";
const UNAVAILABLE = "We could not save your changes. Please try again.";

/** Runs a change, and hides technical errors from the visitor. */
async function attempt<T>(name: string, run: () => Promise<Result<T>>): Promise<Result<T>> {
  try {
    return await run();
  } catch (error) {
    console.error(`Forum: ${name} failed`, error);
    return fail(UNAVAILABLE);
  }
}

const since = (minutes: number) => new Date(Date.now() - minutes * 60_000);

/* ---------- Reading (open to guests) ---------- */

/** Every discussion this visitor may see. Hidden ones are sent to moderators only. */
export async function listForumAction(): Promise<{ posts: ForumPost[]; canModerate: boolean }> {
  const user = await getSessionUser();
  const canModerate = canModerateForum(user);
  const rows = await db.forumPost.findMany({
    where: canModerate ? {} : { hidden: false },
    include: forumInclude,
    orderBy: { createdAt: "desc" },
  });
  return { posts: rows.map((row) => toForumPost(row, user)), canModerate };
}

export async function getForumPhotosAction(postId: string): Promise<FeedbackAttachment[]> {
  const user = await getSessionUser();
  return db.forumAttachment.findMany({
    where: { post: { id: text(postId), ...(canModerateForum(user) ? {} : { hidden: false }) } },
    select: { id: true, name: true, dataUrl: true },
    orderBy: { id: "asc" },
  });
}

/* ---------- Taking part (signed-in users) ---------- */

export async function createPostAction(input: PostInput): Promise<Result<{ id: string }>> {
  return attempt("create post", async () => {
    const user = await getSessionUser();
    if (!user) return fail(LOGIN);
    const post = checkPost(input);
    if (!post.ok) return post;
    const photos = checkPhotos(input.attachments);
    if (!photos.ok) return photos;

    const { count, minutes } = FORUM_RATE_LIMITS.posts;
    const recent = await db.forumPost.count({ where: { authorId: user.id, createdAt: { gte: since(minutes) } } });
    if (recent >= count) return fail(TOO_FAST);

    // Photos are created together with the post, so a failed save leaves nothing behind.
    const created = await db.forumPost.create({
      data: { ...post.data, authorId: user.id, attachments: { create: photos.data } },
    });
    return { ok: true, data: { id: created.id } };
  });
}

export async function addReplyAction(postId: string, message: string): Promise<Result> {
  return attempt("add reply", async () => {
    const user = await getSessionUser();
    if (!user) return fail(LOGIN);
    const body = checkReply(message);
    if (!body.ok) return body;

    const { count, minutes } = FORUM_RATE_LIMITS.replies;
    const recent = await db.forumReply.count({ where: { authorId: user.id, createdAt: { gte: since(minutes) } } });
    if (recent >= count) return fail(TOO_FAST);

    const post = await db.forumPost.findUnique({ where: { id: text(postId) } });
    if (!post || (post.hidden && !canModerateForum(user))) return fail(GONE);
    await db.forumReply.create({
      // "Official" is decided by the account's role, never by the browser.
      data: { postId: post.id, authorId: user.id, body: body.data, official: user.role !== "community" },
    });
    return done;
  });
}

/** Sets the like on or off. The table's key (post + user) allows one like per account. */
export async function setLikeAction(postId: string, liked: boolean): Promise<Result> {
  return attempt("like", async () => {
    const user = await getSessionUser();
    if (!user) return fail("Log in to like discussions.");
    const post = await db.forumPost.findUnique({ where: { id: text(postId) } });
    if (!post || (post.hidden && !canModerateForum(user))) return fail(GONE);

    const key = { postId: post.id, userId: user.id };
    if (liked === true) await db.forumLike.createMany({ data: [key], skipDuplicates: true });
    else await db.forumLike.deleteMany({ where: key });
    return done;
  });
}

/** Authors can delete their own discussion, unless a moderator has hidden it. */
export async function deletePostAction(postId: string): Promise<Result> {
  return attempt("delete post", async () => {
    const user = await getSessionUser();
    if (!user) return fail("Log in to manage your discussions.");
    // Ownership is part of the query, so another person's discussion can never match.
    const { count } = await db.forumPost.deleteMany({
      where: { id: text(postId), authorId: user.id, hidden: false },
    });
    return count > 0 ? done : fail("You can only delete your own discussions that are still visible.");
  });
}

/** Reports a discussion, or one of its replies when replyId is given. One report per account. */
export async function reportAction(postId: string, replyId: string | null, input: ReportInput): Promise<Result> {
  return attempt("report", async () => {
    const user = await getSessionUser();
    if (!user) return fail("Log in to report content.");
    const report = checkReport(input);
    if (!report.ok) return report;

    const visible = canModerateForum(user) ? {} : { hidden: false };
    const post = await db.forumPost.findFirst({ where: { id: text(postId), ...visible } });
    if (!post) return fail(GONE);
    const reply = replyId ? await db.forumReply.findFirst({ where: { id: text(replyId), postId: post.id, ...visible } }) : null;
    if (replyId && !reply) return fail(REPLY_GONE);

    const target = reply ? { replyId: reply.id } : { postId: post.id };
    try {
      await db.$transaction([
        db.forumFlag.create({ data: { ...report.data, ...target, reporterId: user.id } }),
        reply
          ? db.forumReply.update({ where: { id: reply.id }, data: { reported: true } })
          : db.forumPost.update({ where: { id: post.id }, data: { reported: true } }),
      ]);
    } catch (error) {
      // P2002: the unique rule in the table refused a second report from the same account.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        return fail("You have already reported this.");
      }
      throw error;
    }
    return done;
  });
}

/* ---------- Moderation (admins, and staff with the forum permission) ---------- */

/** Hiding keeps the reports for the record and takes the item out of the review queue. */
export async function setHiddenAction(postId: string, replyId: string | null, hidden: boolean): Promise<Result> {
  return attempt("moderate", async () => {
    if (!canModerateForum(await getSessionUser())) return fail(NOT_ALLOWED);
    const data = { hidden: hidden === true, reported: false };
    const { count } = replyId
      ? await db.forumReply.updateMany({ where: { id: text(replyId), postId: text(postId) }, data })
      : await db.forumPost.updateMany({ where: { id: text(postId) }, data });
    return count > 0 ? done : fail(replyId ? REPLY_GONE : GONE);
  });
}

/** Dismissing decides that the content is fine, so its reports are removed. */
export async function dismissReportsAction(postId: string, replyId: string | null): Promise<Result> {
  return attempt("dismiss reports", async () => {
    if (!canModerateForum(await getSessionUser())) return fail(NOT_ALLOWED);
    const data = { reported: false };
    if (replyId) {
      const reply = { id: text(replyId), postId: text(postId) };
      await db.$transaction([
        db.forumFlag.deleteMany({ where: { reply } }),
        db.forumReply.updateMany({ where: reply, data }),
      ]);
    } else {
      const id = text(postId);
      await db.$transaction([
        db.forumFlag.deleteMany({ where: { postId: id } }),
        db.forumPost.updateMany({ where: { id }, data }),
      ]);
    }
    return done;
  });
}
