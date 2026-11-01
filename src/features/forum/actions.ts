import { getState, updateState } from "@/lib/store";
import type { AppState, ForumCategory, ForumPost, ForumReply, SessionUser } from "@/types";
import { FORUM_CATEGORIES, FORUM_LIMITS } from "./constants";

export type Result<T = void> = { ok: true; data: T } | { ok: false; error: string };
const NOT_SAVED = "We could not save your changes. Browser storage may be full.";
const LOGIN = "Log in to take part in the forum.";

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

export function createPost(input: { title: string; category: string; body: string }, user: Actor): Result<{ id: string }> {
  const state = getState();
  if (!state || !user) return { ok: false, error: LOGIN };
  const title = input.title.trim();
  const body = input.body.trim();
  if (!FORUM_CATEGORIES.some((c) => c.value === input.category)) return { ok: false, error: "Choose a topic for your discussion." };
  if (title.length < FORUM_LIMITS.titleMin || title.length > FORUM_LIMITS.titleMax)
    return { ok: false, error: `The title must be ${FORUM_LIMITS.titleMin} to ${FORUM_LIMITS.titleMax} characters.` };
  if (body.length < FORUM_LIMITS.bodyMin || body.length > FORUM_LIMITS.bodyMax)
    return { ok: false, error: `Your message must be ${FORUM_LIMITS.bodyMin} to ${FORUM_LIMITS.bodyMax} characters.` };

  let id = "";
  const saved = updateState((s) => {
    id = nextId("f", s.forum.map((p) => p.id));
    const post: ForumPost = {
      id, title, body, category: input.category as ForumCategory,
      authorId: user.id, authorName: user.name, createdAt: new Date().toISOString(),
      reported: false, hidden: false, replies: [],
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

export function reportPost(postId: string) {
  return updateState((s) => mapPost(s, postId, (p) => (p.reported ? p : { ...p, reported: true })));
}
export function reportReply(postId: string, replyId: string) {
  return updateState((s) => mapReply(s, postId, replyId, (r) => (r.reported ? r : { ...r, reported: true })));
}

/* Moderation: staff only */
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
    replyId ? mapReply(s, postId, replyId, (r) => ({ ...r, reported: false })) : mapPost(s, postId, (p) => ({ ...p, reported: false })),
  );
}
