"use client";

import { useEffect, useMemo, useState } from "react";
import type { Announcement } from "@/types";
import { getAdminAnnouncements } from "../server";

import Link from "next/link";
import { Search, Plus, X } from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { inputClass } from "@/components/shared/FormField";

import { formatDate } from "@/lib/format";

type StatusFilter = "all" | "Published" | "Draft";

const STATUS = {
  Published: {
    bar: "bg-green-600",
    badge: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    label: "Live on the public portal",
  },
  Draft: {
    bar: "bg-amber-500",
    badge: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    label: "Not visible to the public yet",
  },
} as const;

export default function AnnouncementList() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    getAdminAnnouncements()
      .then((data) => setAnnouncements(data))   // put the rows on screen
      .catch(() => setAnnouncements([]))
      .finally(() => setReady(true));           // stop showing the loading box
  }, []);                       // [] = run once, when the page opens
  const [status, setStatus] = useState<StatusFilter>("all");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [query, setQuery] = useState("");


  const rows = useMemo(() => {
    const q = query.toLowerCase().trim();

    return announcements.filter((item) => {
      const matchStatus = status === "all" || item.status === status;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const matchUrgent = !urgentOnly || item.urgent;

      return matchStatus && matchSearch && matchUrgent;
    });
  }, [announcements, status, query, urgentOnly]);

  if (!ready) return <Skeleton className="h-96" />;

  const total = announcements.length;
  const published = announcements.filter((a) => a.status === "Published").length;
  const draft = announcements.filter((a) => a.status === "Draft").length;
  const urgent = announcements.filter((a) => a.urgent).length;

  // Draft takes the remainder so the two always add up to exactly 100%.
  const publishedPct = total ? Math.round((published / total) * 100) : 0;
  const draftPct = total ? 100 - publishedPct : 0;

  const toggle = (s: "Published" | "Draft") => setStatus(status === s ? "all" : s);
  const clearFilters = () => {
    setQuery("");
    setStatus("all");
    setUrgentOnly(false);
  };

  const segments = [
    { key: "Published" as const, count: published, pct: publishedPct },
    { key: "Draft" as const, count: draft, pct: draftPct },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground md:text-3xl">
            Announcement management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit and publish announcements shown to the public portal.
          </p>
        </div>

        <Link href="/admin/announcements/create" className="btn btn-primary shrink-0">
          <Plus className="size-4" />
          Create Announcement
        </Link>
      </div>

      {/* Pipeline + quick stats */}
      <div className="grid gap-1 lg:grid-cols-[minmax(0,1fr)_11rem]">
        <section
          aria-label="Publishing pipeline"
          className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5"
        >
          <div className="flex items-baseline justify-between gap-1">
            <h2 className="text-sm font-semibold">Publishing pipeline</h2>
            <span className="text-sm text-muted-foreground">
              {total} announcement{total === 1 ? "" : "s"}
            </span>
          </div>

          {/* Combined bar */}
          <div
            role="group"
            aria-label={`Publishing status: ${publishedPct}% published, ${draftPct}% draft`}
            className="mt-3 flex h-12 w-full overflow-hidden rounded-lg bg-muted"
          >
            {total === 0 ? (
              <span className="flex w-full items-center justify-center text-xs text-muted-foreground">
                No announcements yet
              </span>
            ) : (
              segments.map(
                (s) =>
                  s.count > 0 && (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => toggle(s.key)}
                      aria-pressed={status === s.key}
                      aria-label={`${s.key}: ${s.count} (${s.pct}%)`}
                      title={`${s.key}: ${s.count} (${s.pct}%) – click to filter`}
                      style={{ width: `${s.pct}%` }}
                      className={`flex items-center justify-center overflow-hidden whitespace-nowrap px-2 text-sm font-semibold text-white transition-all duration-500 hover:brightness-110 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${STATUS[s.key].bar} ${
                        status !== "all" && status !== s.key ? "opacity-30" : ""
                      }`}
                    >
                      {s.pct >= 35
                        ? `${s.key} ${s.count} (${s.pct}%)`
                        : s.pct >= 18
                          ? `${s.count} (${s.pct}%)`
                          : s.pct >= 6
                            ? s.count
                            : ""}
                    </button>
                  )
              )
            )}
          </div>
        </section>

        <button
          type="button"
          onClick={() => setUrgentOnly(!urgentOnly)}
          aria-pressed={urgentOnly}
          title="Click to show urgent announcements only"
          className={`flex flex-col justify-between rounded-xl border p-4 text-left shadow-xs transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-red-500 ${
            urgentOnly
              ? "border-red-500 bg-red-100 ring-2 ring-red-500 dark:bg-red-950"
              : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40"
          }`}
        >
          <span className="text-4xl font-bold text-red-700 dark:text-red-300">{urgent}</span>
          <span className="mt-2 text-sm font-medium">
            Urgent
            {urgentOnly && <span className="ml-1 text-xs font-normal">(filtering)</span>}
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search announcements"
            placeholder="Search title, category or location"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${inputClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className={inputClass}
        >
          <option value="all">All Status</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {rows.map((item) => (
              <tr key={item.id} className="hover:bg-muted/40">
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/announcements/${item.id}`}
                    className="font-semibold hover:text-secondary hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">{item.location}</p>
                </td>

                <td className="px-4 py-3">{item.category}</td>

                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={`rounded px-2 py-1 text-xs font-medium ${
                        STATUS[item.status as "Published" | "Draft"]?.badge ?? ""
                      }`}
                    >
                      {item.status}
                    </span>
                    {item.urgent && (
                      <span className="rounded bg-red-100 px-2 py-1 text-xs font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                        Urgent
                      </span>
                    )}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-3">{formatDate(item.updatedAt)}</td>

                <td className="px-4 py-3">
                  <Link
                    href={`/admin/announcements/${item.id}`}
                    className="text-secondary hover:underline"
                  >
                    View Details
                  </Link>
                </td>
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                  <p className="font-medium text-foreground">No announcements match</p>
                  <p className="mt-1">Try a different keyword or status.</p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted"
                  >
                    <X className="size-4" /> Clear filters
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}