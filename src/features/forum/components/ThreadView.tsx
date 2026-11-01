"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, EyeOff, Flag, Send } from "lucide-react";
import LoginPrompt from "@/features/auth/components/LoginPrompt";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { formatDateTime } from "@/lib/datetime";
import { useSession } from "@/lib/useAppState";
import type { SessionUser } from "@/types";
import { addReply, reportPost, reportReply, setPostHidden, setReplyHidden } from "../actions";
import { FORUM_LIMITS } from "../constants";
import { ForumCategoryBadge, ReportedBadge, TeamBadge } from "./badges";

export default function ThreadView({ postId }: { postId: string }) {
  const { ready, state, user, isStaff } = useSession();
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

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
      {back}
      <article className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-6 shadow-xs md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <ForumCategoryBadge category={post.category} />
          {roleOf(post.authorId) && roleOf(post.authorId) !== "community" && <TeamBadge />}
          {post.reported && <ReportedBadge />}
          {post.hidden && <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground"><EyeOff className="size-3" aria-hidden="true" />Hidden from the public</span>}
        </div>
        <h1 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">{post.title}</h1>
        <p className="text-xs text-muted-foreground">{post.authorName} · <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time></p>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{post.body}</p>
        <Actions
          reported={post.reported}
          hidden={post.hidden}
          isStaff={isStaff}
          onReport={() => reportPost(post.id)}
          onHide={() => setPostHidden(post.id, !post.hidden, user)}
        />
      </article>

      <section aria-labelledby="replies-heading" className="flex flex-col gap-3">
        <h2 id="replies-heading" className="text-lg font-semibold text-navy">{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</h2>
        {replies.length === 0 && <p className="rounded-xl border border-dashed border-input bg-card p-5 text-sm text-muted-foreground">No replies yet. Be the first to respond.</p>}
        <ul className="flex flex-col gap-3">
          {replies.map((r) => (
            <li key={r.id} className={`flex flex-col gap-2 rounded-xl border p-5 shadow-xs ${r.official ? "border-secondary/40 bg-accent/60" : "border-border bg-card"}`}>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span className="text-sm font-semibold text-foreground">{r.authorName}</span>
                {r.official && <TeamBadge label="Official response" />}
                {r.reported && <ReportedBadge />}
                <time dateTime={r.createdAt}>{formatDateTime(r.createdAt)}</time>
                {r.hidden && <span className="inline-flex items-center gap-1"><EyeOff className="size-3" aria-hidden="true" />Hidden</span>}
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">{r.body}</p>
              <Actions reported={r.reported} hidden={r.hidden} isStaff={isStaff} onReport={() => reportReply(post.id, r.id)} onHide={() => setReplyHidden(post.id, r.id, !r.hidden, user)} />
            </li>
          ))}
        </ul>
      </section>

      {user ? <ReplyForm postId={post.id} official={isStaff} user={user} /> : <LoginPrompt message="Log in or create an account to reply to this discussion." />}
    </div>
  );
}

function Actions({ reported, hidden, isStaff, onReport, onHide }: { reported: boolean; hidden: boolean; isStaff: boolean; onReport: () => void; onHide: () => void }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3 text-xs">
      {!reported && !confirming && (
        <button type="button" onClick={() => setConfirming(true)} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline">
          <Flag className="size-3.5" aria-hidden="true" />Report
        </button>
      )}
      {confirming && !reported && (
        <span role="group" aria-label="Confirm report" className="inline-flex items-center gap-2 text-muted-foreground">
          Report this to the moderators?
          <button type="button" onClick={() => { onReport(); setConfirming(false); }} className="font-semibold text-destructive hover:underline">Yes, report</button>
          <button type="button" onClick={() => setConfirming(false)} className="hover:underline">Cancel</button>
        </span>
      )}
      {reported && <span role="status" className="text-muted-foreground">Reported. Moderators will review it.</span>}
      {isStaff && (
        <button type="button" onClick={onHide} className="inline-flex items-center gap-1 font-medium text-secondary hover:underline">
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
