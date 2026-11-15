"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeOff, Heart, MessageCircle, SearchX } from "lucide-react";
import FilterChips from "@/components/shared/FilterChips";
import { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { timeAgo } from "@/lib/datetime";
import { useSession } from "@/lib/useAppState";
import type { ForumCategory, ForumPost, User } from "@/types";
import { hasReported } from "../actions";
import { FORUM_CATEGORIES } from "../constants";
import AuthorAvatar from "./AuthorAvatar";
import { ForumCategoryBadge, ReportedBadge, TeamBadge } from "./badges";
import ForumHeader from "./ForumHeader";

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

  const stats = useMemo(() => {
    if (!state) return null;
    const open = state.forum.filter((p) => isStaff || !p.hidden);
    return {
      discussions: open.length,
      replies: open.reduce((n, p) => n + p.replies.filter((r) => isStaff || !r.hidden).length, 0),
      official: open.filter((p) => p.replies.some((r) => r.official && (isStaff || !r.hidden))).length,
    };
  }, [state, isStaff]);

  const filtering = category !== "all" || query.trim() !== "";
  const clearFilters = () => {
    setCategory("all");
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-6">
      <ForumHeader
        query={query}
        onQueryChange={setQuery}
        stats={stats}
      />

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section aria-label="Discussions" className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-xs">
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
          </div>

          {ready && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
                {visible.length} {visible.length === 1 ? "discussion" : "discussions"}
                {query.trim() && <> matching “{query.trim()}”</>}
              </p>
              <select aria-label="Sort discussions" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${inputClass} w-auto`}>
                <option value="activity">Latest activity</option>
                <option value="newest">Newest first</option>
                <option value="replies">Most replies</option>
              </select>
            </div>
          )}

          {!ready ? (
            <>
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-input bg-card px-6 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <SearchX className="size-6" aria-hidden="true" />
              </span>
              <p className="font-semibold text-foreground">
                {mineOnly && posts.length === 0 ? "You haven't started any discussions yet" : "No discussions match"}
              </p>
              <p className="max-w-sm text-sm text-muted-foreground">
                {mineOnly && posts.length === 0
                  ? "Start one and it will show up here."
                  : "Try another topic or search term, or start the discussion yourself."}
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {filtering && (
                  <button type="button" onClick={clearFilters} className="btn btn-outline">Clear filters</button>
                )}
                <Link href="/forum/new" className="btn btn-primary">Start a discussion</Link>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {visible.map((p) => (
                <li key={p.id}>
                  <ThreadCard post={p} users={state?.users ?? []} isStaff={isStaff} viewerId={user?.id} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-28">
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <h2 className="mb-2 text-lg font-semibold text-navy">Community guidelines</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
              <li>Be respectful and keep to the topic.</li>
              <li>Do not share phone numbers, addresses or other personal details.</li>
              <li>No advertising or spam. Moderators remove reported posts.</li>
            </ul>
          </section>
          <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
            <h2 className="mb-2 text-lg font-semibold text-navy">Something needs fixing?</h2>
            <p className="mb-3 text-sm text-muted-foreground">Forum posts are not tracked. A complaint gets a reference number and an official response.</p>
            <Link href="/complaints" className="btn btn-primary">Submit a complaint</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

function ThreadCard({ post, users, isStaff, viewerId }: { post: ForumPost; users: User[]; isStaff: boolean; viewerId?: string }) {
  const author = users.find((u) => u.id === post.authorId);
  const byTeam = !!author && author.role !== "community";
  const official = post.replies.some((r) => r.official && !r.hidden);
  const youReported = hasReported(post.reports, viewerId);
  return (
    <article className="group relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-secondary/50 hover:shadow-md focus-within:border-secondary/50 focus-within:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <ForumCategoryBadge category={post.category} />
        {byTeam && <TeamBadge />}
        {official && <TeamBadge label="Official reply" />}
        {isStaff && post.reported && <ReportedBadge />}
        {youReported && <span className="text-xs text-muted-foreground">You reported this</span>}
        {post.hidden && (
          <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
            <EyeOff className="size-3" aria-hidden="true" />
            Hidden
          </span>
        )}
      </div>
      <h3 className="text-lg font-semibold leading-snug text-foreground">
        <Link href={`/forum/${post.id}`} className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-secondary">{post.title}</Link>
      </h3>
      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{post.body}</p>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <AuthorAvatar name={post.authorName} className="size-6 text-[10px]" />
          <span className="font-medium text-foreground">{post.authorName}</span>
          <span>· {timeAgo(post.createdAt)}</span>
        </span>
        <span className="inline-flex items-center gap-3">
          <span className="inline-flex items-center gap-1"><Heart className="size-3.5" aria-hidden="true" />{post.likes?.length ?? 0}<span className="sr-only"> likes</span></span>
          <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" aria-hidden="true" />{post.replies.length} {post.replies.length === 1 ? "reply" : "replies"}</span>
        </span>
      </div>
    </article>
  );
}
