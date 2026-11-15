import { getState, updateState } from "@/lib/store";
import type { AppState, FeedbackAttachment, ForumCategory, ForumPost, ForumReply, ForumReport, ForumReportReason, SessionUser } from "@/types";
import { FORUM_CATEGORIES, FORUM_IMAGE_LIMITS, FORUM_LIMITS, REPORT_DETAILS_MAX, REPORT_REASONS } from "./constants";

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };
const NOT_SAVED = "We could not save your changes. Browser storage may be full.";
const LOGIN = "Log in to take part in the forum.";
const REPORT_LOGIN = "Log in to report content.";

/** The logged-in user comes from the team's login (useAuth) and is passed in by the UI. */
type Actor = SessionUser | null;
const isStaff = (u: Actor) => !!u && (u.role === "staff" || u.role === "admin");

function nextId(prefix: string, ids: string[]) {
  const max = ids.reduce((m, id) => Math.max(m, Number(id.slice(prefix.length)) || 0), 0);
  return `${prefix}${max + 1}`;
}

function mapPost(s: AppState, id: string, change: (p: ForumPost) => ForumPost): AppState {
  return { ...s, forum: s.forum.map((p) => (p.id === id ? change(p) : p)) };
}

function mapReply(s: AppState, postId: string, replyId: string, change: (r: ForumReply) => ForumReply): AppState {
  return mapPost(s, postId, (p) => ({ ...p, replies: p.replies.map((r) => (r.id === replyId ? change(r) : r)) }));
}

/**
 * Re-checks every photo on save (the browser checks are only a convenience).
 * Photos are stored as compressed JPEG data URLs, so anything else is rejected.
 */
function cleanAttachments(list: FeedbackAttachment[] | undefined): Result<FeedbackAttachment[]> {
  if (!list || list.length === 0) return { ok: true, data: [] };
  if (!Array.isArray(list) || list.length > FORUM_IMAGE_LIMITS.count) {
    return { ok: false, error: `You can attach up to ${FORUM_IMAGE_LIMITS.count} photos.` };
  }
  const cleaned: FeedbackAttachment[] = [];
  for (const item of list) {
    const url = item?.dataUrl;
    if (typeof url !== "string" || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url)) {
      return { ok: false, error: "One of the photos is not a supported image. Use JPG, PNG or WebP." };
    }
    if (url.length > FORUM_IMAGE_LIMITS.maxEncodedChars) {
      return { ok: false, error: "One of the photos is too large. Try a smaller image." };
    }
    const name = String(item.name ?? "").replace(/[^\w.\- ]+/g, "").trim().slice(0, FORUM_IMAGE_LIMITS.nameMax) || "photo.jpg";
    cleaned.push({ id: "", name, dataUrl: url }); // id is generated when the post is saved
  }
  return { ok: true, data: cleaned };
}

export function createPost(input: { title: string; category: string; body: string; attachments?: FeedbackAttachment[] }, user: Actor): Result<{ id: string }> {
  const state = getState();
  if (!state || !user) return { ok: false, error: LOGIN };
  const title = input.title.trim();
  const body = input.body.trim();
  if (!FORUM_CATEGORIES.some((c) => c.value === input.category)) return { ok: false, error: "Choose a topic for your discussion." };
  if (title.length < FORUM_LIMITS.titleMin || title.length > FORUM_LIMITS.titleMax)
    return { ok: false, error: `The title must be ${FORUM_LIMITS.titleMin} to ${FORUM_LIMITS.titleMax} characters.` };
  if (body.length < FORUM_LIMITS.bodyMin || body.length > FORUM_LIMITS.bodyMax)
    return { ok: false, error: `Your message must be ${FORUM_LIMITS.bodyMin} to ${FORUM_LIMITS.bodyMax} characters.` };

  const photos = cleanAttachments(input.attachments);
  if (!photos.ok) return photos;

  // Photos are saved in the same update as the post, so a failed save leaves nothing behind.
  let id = "";
  const saved = updateState((s) => {
    id = nextId("f", s.forum.map((p) => p.id));
    const post: ForumPost = {
      id, title, body, category: input.category as ForumCategory,
      authorId: user.id, authorName: user.name, createdAt: new Date().toISOString(),
      reported: false, hidden: false, replies: [],
      attachments: photos.data.length > 0 ? photos.data.map((a, i) => ({ ...a, id: `${id}-img${i + 1}` })) : undefined,
    };
    return { ...s, forum: [post, ...s.forum] };
  });
  return saved ? { ok: true, data: { id } } : { ok: false, error: NOT_SAVED };
}

export function addReply(postId: string, text: string, user: Actor): Result {
  const state = getState();
  if (!state || !user) return { ok: false, error: LOGIN };
  const body = text.trim();
  if (body.length < 2) return { ok: false, error: "Write a reply first." };
  if (body.length > FORUM_LIMITS.bodyMax) return { ok: false, error: `Keep replies under ${FORUM_LIMITS.bodyMax} characters.` };

  const saved = updateState((s) => {
    const id = nextId("r", s.forum.flatMap((p) => p.replies.map((r) => r.id)));
    const reply: ForumReply = {
      id, body, authorId: user.id, authorName: user.name, createdAt: new Date().toISOString(),
      official: isStaff(user), reported: false, hidden: false,
    };
    return mapPost(s, postId, (p) => ({ ...p, replies: [...p.replies, reply] }));
  });
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}

/* ------------------------------------------------------------------ */
/* Own discussions and likes: signed-in users only                     */
/* ------------------------------------------------------------------ */

const MANAGE_LOGIN = "Log in to manage your discussions.";
const LIKE_LOGIN = "Log in to like discussions.";

export const hasLiked = (likes: string[] | undefined, userId: string | undefined) =>
  !!userId && !!likes?.includes(userId);

/** The identity must be a real, active account in the store (never trusted from the form). */
const isKnownUser = (state: AppState, user: Actor) => !!user && state.users.some((u) => u.id === user.id && u.active);

/** Authors can delete their own discussion. Replies, photos, likes and reports go with it. */
export function deletePost(postId: string, user: Actor): Result {
  const state = getState();
  if (!state || !user || !isKnownUser(state, user)) return { ok: false, error: MANAGE_LOGIN };
  const post = state.forum.find((p) => p.id === postId);
  if (!post) return { ok: false, error: "This discussion no longer exists." };
  if (post.authorId !== user.id) return { ok: false, error: "You can only delete your own discussions." };
  // A moderator's decision cannot be undone by deleting the evidence.
  if (post.hidden) return { ok: false, error: "A moderator has hidden this discussion, so it cannot be deleted." };

  const saved = updateState((s) => ({ ...s, forum: s.forum.filter((p) => p.id !== postId) }));
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}

/** Like or unlike a discussion. One like per account; the liker comes from the session user. */
export function toggleLike(postId: string, user: Actor): Result<{ liked: boolean }> {
  const state = getState();
  if (!state || !user || !isKnownUser(state, user)) return { ok: false, error: LIKE_LOGIN };
  const post = state.forum.find((p) => p.id === postId);
  if (!post || (post.hidden && !isStaff(user))) return { ok: false, error: "This discussion no longer exists." };

  const liked = !hasLiked(post.likes, user.id);
  const saved = updateState((s) =>
    mapPost(s, postId, (p) => {
      const current = p.likes ?? [];
      return { ...p, likes: liked ? (current.includes(user.id) ? current : [...current, user.id]) : current.filter((id) => id !== user.id) };
    }),
  );
  return saved ? { ok: true, data: { liked } } : { ok: false, error: NOT_SAVED };
}

/* ------------------------------------------------------------------ */
/* Reporting: signed-in users only                                     */
/* ------------------------------------------------------------------ */

export type ReportInput = { reason: string; details?: string };

export const hasReported = (reports: ForumReport[] | undefined, userId: string | undefined) =>
  !!userId && !!reports?.some((r) => r.reporterId === userId);

/**
 * Every report goes through here. The reporter is taken from the session user
 * (never from the form) and must be a real, active account in the store.
 */
function buildReport(state: AppState, user: Actor, input: ReportInput, existing: ForumReport[] | undefined): Result<ForumReport> {
  if (!user) return { ok: false, error: REPORT_LOGIN };
  if (!state.users.some((u) => u.id === user.id && u.active)) return { ok: false, error: REPORT_LOGIN };

  const reason = REPORT_REASONS.find((r) => r.value === input.reason)?.value;
  if (!reason) return { ok: false, error: "Choose a reason for your report." };
  const details = (input.details ?? "").trim();
  if (details.length > REPORT_DETAILS_MAX) return { ok: false, error: `Keep the details under ${REPORT_DETAILS_MAX} characters.` };
  if (hasReported(existing, user.id)) return { ok: false, error: "You have already reported this." };

  return {
    ok: true,
    data: {
      reporterId: user.id,
      reason: reason as ForumReportReason,
      details: details || undefined,
      createdAt: new Date().toISOString(),
    },
  };
}

export function reportPost(postId: string, input: ReportInput, user: Actor): Result {
  const state = getState();
  if (!user) return { ok: false, error: REPORT_LOGIN };
  const post = state?.forum.find((p) => p.id === postId);
  if (!state || !post || (post.hidden && !isStaff(user))) return { ok: false, error: "This discussion no longer exists." };

  const built = buildReport(state, user, input, post.reports);
  if (!built.ok) return built;

  const saved = updateState((s) =>
    mapPost(s, postId, (p) =>
      hasReported(p.reports, user.id) ? p : { ...p, reported: true, reports: [...(p.reports ?? []), built.data] },
    ),
  );
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}

export function reportReply(postId: string, replyId: string, input: ReportInput, user: Actor): Result {
  const state = getState();
  if (!user) return { ok: false, error: REPORT_LOGIN };
  const post = state?.forum.find((p) => p.id === postId);
  const reply = post?.replies.find((r) => r.id === replyId);
  if (!state || !post || !reply || ((post.hidden || reply.hidden) && !isStaff(user))) {
    return { ok: false, error: "This reply no longer exists." };
  }

  const built = buildReport(state, user, input, reply.reports);
  if (!built.ok) return built;

  const saved = updateState((s) =>
    mapReply(s, postId, replyId, (r) =>
      hasReported(r.reports, user.id) ? r : { ...r, reported: true, reports: [...(r.reports ?? []), built.data] },
    ),
  );
  return saved ? { ok: true, data: undefined } : { ok: false, error: NOT_SAVED };
}

/* Moderation: staff only. Hiding keeps the reports for the record; dismissing clears them. */
function guard(actor: Actor) {
  return !!getState() && isStaff(actor);
}
export function setPostHidden(postId: string, hidden: boolean, actor: Actor) {
  if (!guard(actor)) return false;
  return updateState((s) => mapPost(s, postId, (p) => ({ ...p, hidden, reported: false })));
}
export function setReplyHidden(postId: string, replyId: string, hidden: boolean, actor: Actor) {
  if (!guard(actor)) return false;
  return updateState((s) => mapReply(s, postId, replyId, (r) => ({ ...r, hidden, reported: false })));
}
export function dismissReport(postId: string, actor: Actor, replyId?: string) {
  if (!guard(actor)) return false;
  return updateState((s) =>
    replyId
      ? mapReply(s, postId, replyId, (r) => ({ ...r, reported: false, reports: [] }))
      : mapPost(s, postId, (p) => ({ ...p, reported: false, reports: [] })),
  );
}
