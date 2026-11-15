"use client";

import Link from "next/link";
import { MessageCircle, MessagesSquare, Plus, Search, ShieldCheck, Users, X } from "lucide-react";

export type ForumStats = { discussions: number; replies: number; official: number };

/** Community hero for the forum page: headline, live search, start button and real stats. */
export default function ForumHeader({
  query,
  onQueryChange,
  stats,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  stats: ForumStats | null;
}) {
  return (
    <header
      aria-labelledby="forum-hero-heading"
      className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-primary-hover to-secondary text-white shadow-md"
    >
      {/* Subtle texture + glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.12] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]"
      />
      <div aria-hidden="true" className="absolute -right-24 -top-24 size-72 rounded-full bg-white/10 blur-2xl" />

      <div className="relative grid gap-8 p-6 md:p-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white">
              <Users className="size-3.5" aria-hidden="true" />
              Community
            </p>
            <h1
              id="forum-hero-heading"
              className="text-balance text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl"
            >
              Your community, your voice.
            </h1>
            <p className="max-w-xl text-pretty text-base leading-relaxed text-white/85">
              Connect with neighbours, share updates and discuss the Mutiara Line construction with the community.
            </p>
          </div>

          {/* Search + action */}
          <div className="flex max-w-2xl flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                aria-label="Search discussions"
                placeholder="Search discussions by title or message..."
                className="h-12 w-full rounded-xl border border-transparent bg-white pl-12 pr-11 text-sm text-foreground shadow-sm placeholder:text-muted-foreground/80 focus-visible:outline-white [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => onQueryChange("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <Link
              href="/forum/new"
              className="btn h-12 shrink-0 gap-2 bg-white px-6 text-base font-semibold text-primary shadow-sm hover:bg-accent focus-visible:outline-white"
            >
              <Plus className="size-5" aria-hidden="true" />
              Start a discussion
            </Link>
          </div>
        </div>

        {/* Decorative discussion graphic (desktop only) */}
        <div aria-hidden="true" className="relative hidden h-56 w-64 lg:block">
          <div className="absolute left-0 top-2 flex w-48 flex-col gap-2 rounded-2xl rounded-bl-sm border border-white/20 bg-white/15 p-4 backdrop-blur-sm">
            <span className="h-2 w-24 rounded-full bg-white/70" />
            <span className="h-2 w-32 rounded-full bg-white/40" />
            <span className="h-2 w-20 rounded-full bg-white/40" />
          </div>
          <div className="absolute bottom-2 right-0 flex w-44 flex-col gap-2 rounded-2xl rounded-br-sm bg-white p-4 shadow-lg">
            <span className="h-2 w-20 rounded-full bg-primary/70" />
            <span className="h-2 w-28 rounded-full bg-primary/25" />
          </div>
          <span className="absolute right-6 top-0 flex size-12 items-center justify-center rounded-full bg-white/20 text-white">
            <MessagesSquare className="size-6" />
          </span>
        </div>
      </div>
    </header>
  );
}
