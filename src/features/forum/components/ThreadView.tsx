"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, EyeOff, Flag, Heart, Send, Trash2 } from "lucide-react";
import LoginPrompt from "@/features/auth/components/LoginPrompt";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { formatDateTime } from "@/lib/datetime";
import { useSession } from "@/lib/useAppState";
import type { SessionUser } from "@/types";
import { addReply, deletePost, hasLiked, hasReported, reportPost, reportReply, setPostHidden, setReplyHidden, toggleLike } from "../actions";
import { FORUM_LIMITS } from "../constants";
import AuthorAvatar from "./AuthorAvatar";
import DeleteDialog from "./DeleteDialog";
import ForumImageGallery from "./ForumImageGallery";
import ReportDialog from "./ReportDialog";
import { ForumCategoryBadge, ReportedBadge, TeamBadge } from "./badges";

type ReportTarget = { replyId?: string } | null;

export default function ThreadView({ postId }: { postId: string }) {
  const { ready, state, user, isStaff } = useSession();
  const router = useRouter();
  const [reportTarget, setReportTarget] = useState<ReportTarget>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [likeError, setLikeError] = useState("");
  if (!ready) return <Skeleton className="h-96" />;

  const post = state?.forum.find((p) => p.id === postId);
  const back = (
    <Link href="/forum" className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-secondary hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" />Community forum
    </Link>
  );

  if (!post || (post.hidden && !isStaff)) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h1 className="text-2xl font-bold text-foreground">{post ? "This discussion was removed" : "Discussion not found"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{post ? "A moderator removed it for breaking the community guidelines." : "It may have been deleted or the link is wrong."}</p>
        </div>
      </div>
    );
  }

  const roleOf = (id: string) => state?.users.find((u) => u.id === id)?.role;
  const replies = post.replies.filter((r) => !r.hidden || isStaff);
  const isAuthor = !!user && post.authorId === user.id;
  const likes = post.likes?.length ?? 0;
  const liked = hasLiked(post.likes, user?.id);
  const authorIsTeam = !!roleOf(post.authorId) && roleOf(post.authorId) !== "community";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {back}

      {/* Original discussion */}
      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <ForumCategoryBadge category={post.category} />
            {isStaff && post.reported && <ReportedBadge />}
            {post.hidden && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <EyeOff className="size-3" aria-hidden="true" />Hidden from the public
              </span>
            )}
          </div>
          <h1 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">{post.title}</h1>
          <div className="flex items-center gap-3">
            <AuthorAvatar name={post.authorName} className="size-10 text-sm" />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
                {post.authorName}
                {authorIsTeam && <TeamBadge />}
              </p>
              <p className="text-xs text-muted-foreground">
                <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
              </p>
            </div>
          </div>
          <p className="whitespace-pre-line border-t border-border pt-4 text-base leading-relaxed text-foreground">{post.body}</p>
          {post.attachments && post.attachments.length > 0 && <ForumImageGallery images={post.attachments} />}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/40 px-6 py-3 md:px-8">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {user ? (
              <button
                type="button"
                aria-pressed={liked}
                aria-label={`${liked ? "Unlike" : "Like"} this discussion (${likes} ${likes === 1 ? "like" : "likes"})`}
                onClick={() => {
                  const r = toggleLike(post.id, user);
                  setLikeError(r.ok ? "" : r.error);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                  liked ? "border-secondary bg-accent text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Heart className={`size-4 ${liked ? "fill-current" : ""}`} aria-hidden="true" />
                {liked ? "Liked" : "Like"} · {likes}
              </button>
            ) : (
              // Guests see the count only; liking needs an account.
              <span className="inline-flex items-center gap-1.5">
                <Heart className="size-4" aria-hidden="true" />
                {likes} {likes === 1 ? "like" : "likes"}
                <span className="text-xs">· <Link href="/login" className="font-medium text-secondary hover:underline">Log in</Link> to like</span>
              </span>
            )}
            <span>{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</span>
            {likeError && <span role="alert" className="text-xs font-medium text-destructive">{likeError}</span>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAuthor && !post.hidden && (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />Delete discussion
              </button>
            )}
            <Actions
              kind="discussion"
              signedIn={!!user}
              reportedByMe={hasReported(post.reports, user?.id)}
              isStaff={isStaff}
              hidden={post.hidden}
              onReport={() => setReportTarget({})}
              onHide={() => setPostHidden(post.id, !post.hidden, user)}
            />
          </div>
        </div>
      </article>

      {/* Replies */}
      <section aria-labelledby="replies-heading" className="flex flex-col gap-3">
        <h2 id="replies-heading" className="text-lg font-semibold text-navy">{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</h2>
        {replies.length === 0 && <p className="rounded-xl border border-dashed border-input bg-card p-5 text-sm text-muted-foreground">No replies yet. Be the first to respond.</p>}
        <ul className="flex flex-col gap-3">
          {replies.map((r) => (
            <li key={r.id} className={`flex gap-3 rounded-xl border p-5 shadow-xs ${r.official ? "border-secondary/40 bg-accent/60" : "border-border bg-card"}`}>
              <AuthorAvatar name={r.authorName} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="text-sm font-semibold text-foreground">{r.authorName}</span>
                  {r.official && <TeamBadge label="Official response" />}
                  {isStaff && r.reported && <ReportedBadge />}
                  <time dateTime={r.createdAt}>{formatDateTime(r.createdAt)}</time>
                  {r.hidden && <span className="inline-flex items-center gap-1"><EyeOff className="size-3" aria-hidden="true" />Hidden</span>}
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{r.body}</p>
                <Actions
                  kind="reply"
                  signedIn={!!user}
                  reportedByMe={hasReported(r.reports, user?.id)}
                  isStaff={isStaff}
                  hidden={r.hidden}
                  onReport={() => setReportTarget({ replyId: r.id })}
                  onHide={() => setReplyHidden(post.id, r.id, !r.hidden, user)}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {user ? <ReplyForm postId={post.id} official={isStaff} user={user} /> : <LoginPrompt message="Log in or create an account to reply to or report this discussion." />}

      {user && confirmDelete && (
        <DeleteDialog
          onClose={() => setConfirmDelete(false)}
          onConfirm={() => {
            const r = deletePost(post.id, user);
            if (r.ok) router.push("/forum");
            return r;
          }}
        />
      )}

      {/* Mounted for signed-in users only; the action re-checks the session user on save. */}
      {user && reportTarget && (
        <ReportDialog
          key={reportTarget.replyId ?? "post"}
          subject={reportTarget.replyId ? "reply" : "discussion"}
          onClose={() => setReportTarget(null)}
          onSubmit={(input) =>
            reportTarget.replyId ? reportReply(post.id, reportTarget.replyId, input, user) : reportPost(post.id, input, user)
          }
        />
      )}
    </div>
  );
}

function Actions({
  kind,
  signedIn,
  reportedByMe,
  isStaff,
  hidden,
  onReport,
  onHide,
}: {
  kind: "discussion" | "reply";
  signedIn: boolean;
  reportedByMe: boolean;
  isStaff: boolean;
  hidden: boolean;
  onReport: () => void;
  onHide: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      {/* Guests get no report control at all. */}
      {signedIn && !reportedByMe && (
        <button type="button" onClick={onReport} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Flag className="size-3.5" aria-hidden="true" />Report {kind}
        </button>
      )}
      {signedIn && reportedByMe && (
        <span role="status" className="inline-flex items-center gap-1 text-muted-foreground">
          <Flag className="size-3.5" aria-hidden="true" />You reported this. Moderators will review it.
        </span>
      )}
      {isStaff && (
        <button type="button" onClick={onHide} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-medium text-secondary hover:bg-muted">
          <EyeOff className="size-3.5" aria-hidden="true" />{hidden ? "Unhide" : "Hide"}
        </button>
      )}
    </div>
  );
}

function ReplyForm({ postId, official, user }: { postId: string; official: boolean; user: SessionUser }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = addReply(postId, text, user);
    if (!r.ok) return setError(r.error);
    setError(""); setText("");
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-xs">
      <FormField id="reply-body" label={official ? "Reply as the project team" : "Your reply"} error={error} hint={`${text.trim().length}/${FORUM_LIMITS.bodyMax} characters`}>
        {(p) => <textarea {...p} rows={4} value={text} maxLength={FORUM_LIMITS.bodyMax} onChange={(e) => setText(e.target.value)} className={`${inputClass} resize-y`} />}
      </FormField>
      <button type="submit" className="btn btn-primary h-10 self-start"><Send className="size-4" aria-hidden="true" />Post reply</button>
    </form>
  );
}
