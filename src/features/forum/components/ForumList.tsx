"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeOff, Loader2, MessageCircle, Plus, Search } from "lucide-react";
import LoginPrompt from "@/features/auth/components/LoginPrompt";
import PageHeader from "@/components/PageHeader";
import FilterChips from "@/components/shared/FilterChips";
import FormField, { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { timeAgo } from "@/lib/datetime";
import { useSession } from "@/lib/useAppState";
import type { ForumCategory, ForumPost, SessionUser, User } from "@/types";
import { createPost } from "../actions";
import { FORUM_CATEGORIES, FORUM_LIMITS } from "../constants";
import { ForumCategoryBadge, ReportedBadge, TeamBadge } from "./badges";


type Sort = "activity" | "newest" | "replies";
const lastActive = (p: ForumPost) => p.replies.reduce((l, r) => (r.createdAt > l ? r.createdAt : l), p.createdAt);

export default function ForumList() {
  const { ready, state, user, isStaff } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const mineOnly = !!user && searchParams.get("mine") === "1";

  const setMineOnly = (value: boolean) =>
    router.replace(value ? "/forum?mine=1" : "/forum", { scroll: false });

  const [category, setCategory] = useState<"all" | ForumCategory>("all");
  const [sort, setSort] = useState<Sort>("activity");
  const [query, setQuery] = useState("");
  const [composing, setComposing] = useState(false);

  const posts = useMemo(
    () =>
      (state?.forum ?? []).filter(
        (p) => (isStaff || !p.hidden) && (!mineOnly || p.authorId === user?.id),
      ),
    [state, isStaff, mineOnly, user],
  );
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts
      .filter((p) => (category === "all" || p.category === category) && (!q || p.title.toLowerCase().includes(q) || p.body.toLowerCase().includes(q)))
      .sort((a, b) =>
        sort === "newest" ? b.createdAt.localeCompare(a.createdAt) : sort === "replies" ? b.replies.length - a.replies.length : lastActive(b).localeCompare(lastActive(a)),
      );
  }, [posts, category, sort, query]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Community"
        title="Community forum"
        description="Share tips, ask neighbours and talk with the project team about the Mutiara Line works. For a problem that needs action, submit a complaint instead."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setComposing((c) => !c)} aria-expanded={composing}>
            <Plus className="size-4" aria-hidden="true" />
            Start a discussion
          </button>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section aria-label="Discussions" className="flex flex-col gap-4">
          {composing && ready && <Composer user={user} onClose={() => setComposing(false)} />}
          {user && (
            <FilterChips<"all" | "mine">
              label="Show discussions"
              value={mineOnly ? "mine" : "all"}
              onChange={(v) => setMineOnly(v === "mine")}
              options={[
                { value: "all", label: "All discussions" },
                { value: "mine", label: "My discussions" },
              ]}
            />
          )}

          <FilterChips<"all" | ForumCategory>
            label="Filter by topic"
            value={category}
            onChange={setCategory}
            options={[
              { value: "all", label: "All topics", count: posts.length },
              ...FORUM_CATEGORIES.map((c) => ({ value: c.value, label: c.value, count: posts.filter((p) => p.category === c.value).length })),
            ]}
          />

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search discussions" placeholder="Search discussions" className={`${inputClass} pl-9`} />
            </div>
            <select aria-label="Sort discussions" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={inputClass}>
              <option value="activity">Latest activity</option>
              <option value="newest">Newest first</option>
              <option value="replies">Most replies</option>
            </select>
          </div>

          {!ready ? (
            <>
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </>
          ) : visible.length === 0 ? (
            <p className="rounded-xl border border-dashed border-input bg-card p-6 text-sm text-muted-foreground">
              {mineOnly && posts.length === 0
                ? "You haven't started any discussions yet."
                : "No discussions match. Try another topic or start one yourself."}
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {visible.map((p) => (
                <li key={p.id}>
                  <ThreadCard post={p} users={state?.users ?? []} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="mb-2 text-lg font-semibold text-navy">Community guidelines</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              <li>Be respectful and keep to the topic.</li>
              <li>Do not share phone numbers, addresses or other personal details.</li>
              <li>No advertising or spam. Moderators remove reported posts.</li>
            </ul>
          </section>
          <section className="rounded-xl border border-border bg-card p-5 shadow-xs">
            <h2 className="mb-2 text-lg font-semibold text-navy">Something needs fixing?</h2>
            <p className="mb-3 text-sm text-muted-foreground">Forum posts are not tracked. A complaint gets a reference number and an official response.</p>
            <Link href="/complaints" className="btn btn-outline">Submit a complaint</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function ThreadCard({ post, users }: { post: ForumPost; users: User[] }) {
  const author = users.find((u) => u.id === post.authorId);
  const byTeam = !!author && author.role !== "community";
  const official = post.replies.some((r) => r.official && !r.hidden);
  return (
    <article className="relative flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <ForumCategoryBadge category={post.category} />
        {byTeam && <TeamBadge />}
        {official && <TeamBadge label="Official reply" />}
        {post.reported && <ReportedBadge />}
        {post.hidden && (
          <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            <EyeOff className="size-3" aria-hidden="true" />
            Hidden
          </span>
        )}
      </div>
      <h3 className="text-lg font-semibold leading-snug text-foreground">
        <Link href={`/forum/${post.id}`} className="after:absolute after:inset-0 hover:underline">{post.title}</Link>
      </h3>
      <p className="line-clamp-2 text-sm text-muted-foreground">{post.body}</p>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{post.authorName}</span>
        <span>{timeAgo(post.createdAt)}</span>
        <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden="true" />{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</span>
      </p>
    </article>
  );
}

function Composer({ user, onClose }: { user: SessionUser | null; onClose: () => void }) {
  const router = useRouter();
  const [v, setV] = useState({ category: "", title: "", body: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!user) {
    return <LoginPrompt message="Anyone can read the forum. Log in or create an account to start a discussion or reply." />;
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = createPost(v, user);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    router.push(`/forum/${r.data.id}`);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-xl border border-secondary/40 bg-card p-5 shadow-xs">
      <h2 className="text-lg font-semibold text-navy">Start a discussion</h2>
      <FormField id="post-category" label="Topic" required>
        {(p) => (
          <select {...p} value={v.category} onChange={(e) => setV({ ...v, category: e.target.value })} className={inputClass}>
            <option value="">Choose a topic…</option>
            {FORUM_CATEGORIES.map((c) => <option key={c.value}>{c.value}</option>)}
          </select>
        )}
      </FormField>
      <FormField id="post-title" label="Title" required>
        {(p) => <input {...p} value={v.title} maxLength={FORUM_LIMITS.titleMax} onChange={(e) => setV({ ...v, title: e.target.value })} className={inputClass} />}
      </FormField>
      <FormField id="post-body" label="Message" required error={error} hint={`${v.body.trim().length}/${FORUM_LIMITS.bodyMax} characters`}>
        {(p) => <textarea {...p} rows={5} value={v.body} maxLength={FORUM_LIMITS.bodyMax} onChange={(e) => setV({ ...v, body: e.target.value })} className={`${inputClass} resize-y`} />}
      </FormField>
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className="btn btn-primary h-10 disabled:opacity-60">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}Post discussion
        </button>
        <button type="button" onClick={onClose} className="btn btn-outline h-10">Cancel</button>
      </div>
    </form>
  );
}
