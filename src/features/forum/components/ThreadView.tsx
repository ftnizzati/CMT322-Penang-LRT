"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, EyeOff, Flag, Heart, Send, Trash2 } from "lucide-react";
import LoginPrompt from "@/features/auth/components/LoginPrompt";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { formatDateTime } from "@/lib/datetime";
import type { FeedbackAttachment } from "@/types";
import { addReply, deletePost, loadForumPhotos, reportContent, setHidden, setLike, type Result } from "../actions";
import { FORUM_LIMITS } from "../constants";
import { useForum } from "../useForum";
import AuthorAvatar from "./AuthorAvatar";
import DeleteDialog from "./DeleteDialog";
import ForumImageGallery from "./ForumImageGallery";
import ReportDialog from "./ReportDialog";
import { ForumCategoryBadge, ReportedBadge, TeamBadge } from "./badges";

type ReportTarget = { replyId?: string } | null;

export default function ThreadView({ postId }: { postId: string }) {
  const { ready, posts, failed, canModerate, user } = useForum();
  const router = useRouter();
  const [reportTarget, setReportTarget] = useState<ReportTarget>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const post = posts.find((p) => p.id === postId);
  if (!ready || (deleting && !post)) return <Skeleton className="h-96" />;

  /** Runs a like or moderation change and shows the reason if it is refused. */
  async function run(change: () => Promise<Result>) {
    if (busy) return;
    setBusy(true);
    const r = await change();
    setBusy(false);
    setActionError(r.ok ? "" : r.error);
  }

  const back = (
    <Link href="/forum" className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-secondary hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" />Community forum
    </Link>
  );

  if (!post) {
    return (
      <div className="flex flex-col gap-4">
        {back}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <h1 className="text-2xl font-bold text-foreground">{failed ? "The forum could not be loaded" : "Discussion not found"}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{failed ? "Please refresh the page to try again." : "It may have been deleted, removed by a moderator, or the link is wrong."}</p>
        </div>
      </div>
    );
  }

  const replies = post.replies; // the server has already removed hidden replies for the public
  const isAuthor = !!user && post.authorId === user.id;
  const likes = post.likeCount ?? 0;
  const liked = !!post.likedByMe;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      {back}

      {/* Original discussion */}
      <article className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <ForumCategoryBadge category={post.category} />
            {post.reported && <ReportedBadge />}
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
                {post.authorIsTeam && <TeamBadge />}
              </p>
              <p className="text-xs text-muted-foreground">
                <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
              </p>
            </div>
          </div>
          <p className="whitespace-pre-line border-t border-border pt-4 text-base leading-relaxed text-foreground">{post.body}</p>
          {post.attachments && post.attachments.length > 0 && <ThreadPhotos postId={post.id} count={post.attachments.length} />}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-muted/40 px-6 py-3 md:px-8">
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {user ? (
              <button
                type="button"
                aria-pressed={liked}
                aria-label={`${liked ? "Unlike" : "Like"} this discussion (${likes} ${likes === 1 ? "like" : "likes"})`}
                disabled={busy}
                onClick={() => run(() => setLike(post.id, !liked))}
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
            {actionError && <span role="alert" className="text-xs font-medium text-destructive">{actionError}</span>}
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
              reportedByMe={!!post.reportedByMe}
              canModerate={canModerate}
              hidden={post.hidden}
              onReport={() => setReportTarget({})}
              onHide={() => run(() => setHidden(post.id, null, !post.hidden))}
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
                  {r.reported && <ReportedBadge />}
                  <time dateTime={r.createdAt}>{formatDateTime(r.createdAt)}</time>
                  {r.hidden && <span className="inline-flex items-center gap-1"><EyeOff className="size-3" aria-hidden="true" />Hidden</span>}
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{r.body}</p>
                <Actions
                  kind="reply"
                  signedIn={!!user}
                  reportedByMe={!!r.reportedByMe}
                  canModerate={canModerate}
                  hidden={r.hidden}
                  onReport={() => setReportTarget({ replyId: r.id })}
                  onHide={() => run(() => setHidden(post.id, r.id, !r.hidden))}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      {user ? <ReplyForm postId={post.id} official={user.role !== "community"} /> : <LoginPrompt message="Log in or create an account to reply to or report this discussion." />}

      {user && confirmDelete && (
        <DeleteDialog
          onClose={() => setConfirmDelete(false)}
          onConfirm={async () => {
            setDeleting(true);
            const r = await deletePost(post.id);
            if (r.ok) router.push("/forum");
            else setDeleting(false);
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
          onSubmit={(input) => reportContent(post.id, reportTarget.replyId ?? null, input)}
        />
      )}
    </div>
  );
}

function Actions({
  kind,
  signedIn,
  reportedByMe,
  canModerate,
  hidden,
  onReport,
  onHide,
}: {
  kind: "discussion" | "reply";
  signedIn: boolean;
  reportedByMe: boolean;
  canModerate: boolean;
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
      {canModerate && (
        <button type="button" onClick={onHide} className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 font-medium text-secondary hover:bg-muted">
          <EyeOff className="size-3.5" aria-hidden="true" />{hidden ? "Unhide" : "Hide"}
        </button>
      )}
    </div>
  );
}

/** Photos are fetched only when a discussion is opened, which keeps the forum list light. */
function ThreadPhotos({ postId, count }: { postId: string; count: number }) {
  const [photos, setPhotos] = useState<FeedbackAttachment[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadForumPhotos(postId)
      .then((rows) => { if (!cancelled) setPhotos(rows); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [postId]);

  if (failed) return <p role="alert" className="text-sm text-muted-foreground">The photos could not be loaded.</p>;
  if (!photos) return <Skeleton className={count > 1 ? "h-32" : "h-48 max-w-sm"} />;
  return <ForumImageGallery images={photos} />;
}

function ReplyForm({ postId, official }: { postId: string; official: boolean }) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = await addReply(postId, text);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setError(""); setText("");
  }
  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-xs">
      <FormField id="reply-body" label={official ? "Reply as the project team" : "Your reply"} error={error} hint={`${text.trim().length}/${FORUM_LIMITS.bodyMax} characters`}>
        {(p) => <textarea {...p} rows={4} value={text} maxLength={FORUM_LIMITS.bodyMax} onChange={(e) => setText(e.target.value)} className={`${inputClass} resize-y`} />}
      </FormField>
      <button type="submit" disabled={busy} className="btn btn-primary h-10 self-start disabled:opacity-60"><Send className="size-4" aria-hidden="true" />Post reply</button>
    </form>
  );
}
