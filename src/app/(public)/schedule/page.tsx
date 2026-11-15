"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Clock3,
  MapPin,
  Route,
  Search,
  List,
  GanttChart,
  X,
} from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { useSession } from "@/lib/useAppState";

import ProjectTimeline 
from "@/features/community/components/ProjectTimeline";

type Status = "Ongoing" | "Upcoming" | "Completed";
type Filter = "All" | Status;
type View = "list" | "timeline";

const FILTERS: Filter[] = ["All", "Ongoing", "Upcoming", "Completed"];
const STATUS_ORDER: Record<string, number> = { Ongoing: 0, Upcoming: 1, Completed: 2 };

const STATUS_STYLE: Record<string, { badge: string; bar: string; dot: string }> = {
  Ongoing: {
    badge: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    bar: "bg-green-600",
    dot: "bg-green-500",
  },
  Upcoming: {
    badge: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    bar: "bg-blue-600",
    dot: "bg-blue-500",
  },
  Completed: {
    badge: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    bar: "bg-gray-400",
    dot: "bg-gray-400",
  },
};

const DAY = 86_400_000;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function toTime(value: string | Date) {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function fmt(value: string | Date, withYear = false) {
  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

function daysFrom(today: number, time: number) {
  return Math.round((time - today) / DAY);
}

/** Plain-language timing, e.g. "Starts in 3 days" or "Ends tomorrow". */
function timing(status: string, start: number, end: number, today: number) {
  const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
  if (status === "Upcoming") {
    const n = daysFrom(today, start);
    return n === 1 ? "Starts tomorrow" : `Starts in ${plural(n)}`;
  }
  if (status === "Ongoing") {
    const n = daysFrom(today, end);
    return n === 0 ? "Ends today" : n === 1 ? "Ends tomorrow" : `Ends in ${plural(n)}`;
  }
  return `Finished ${plural(Math.abs(daysFrom(today, end)))} ago`;
}

export default function Page() {
  const { ready, state } = useSession();

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [view, setView] = useState<View>("list");
  const [openId, setOpenId] = useState<string | null>(null);

  const today = useMemo(() => startOfToday(), []);
  const all = state?.activities ?? [];

  const counts = useMemo(() => {
    const c: Record<Filter, number> = {
      All: all.length,
      Ongoing: 0,
      Upcoming: 0,
      Completed: 0,
    };
    all.forEach((a) => {
      c[a.status as Status] += 1;
    });
    return c;
  }, [all]);

  const activities = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return all
      .filter((item) => {
        const matchSearch =
          keyword === "" ||
          [item.title, item.location, item.roads, item.description]
            .join(" ")
            .toLowerCase()
            .includes(keyword);
        const matchFilter = filter === "All" || item.status === filter;
        return matchSearch && matchFilter;
      })
      .sort(
        (a, b) =>
          STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
          toTime(a.startDate) - toTime(b.startDate)
      );
  }, [all, query, filter]);

  /** Zones whose name overlaps with any part of "Komtar / Jalan Magazine". */
  const zonesFor = (location: string) => {
    const parts = location
      .split(/[\/,]/)
      .map((p) => p.trim().toLowerCase())
      .filter(Boolean);
    return (state?.zones ?? []).filter((zone) => {
      const name = zone.name.toLowerCase();
      return parts.some((p) => name.includes(p) || p.includes(name));
    });
  };

  if (!ready) return <Skeleton className="h-96" />;

  const clearAll = () => {
    setQuery("");
    setFilter("All");
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Project Schedule</h1>
        <p className="mt-2 max-w-prose text-muted-foreground">
          See which Penang LRT Mutiara Line works are happening, where, and when.
        </p>
      </header>

      {/* Search + view toggle */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search activities"
            placeholder="Search by activity, location or road"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-12 w-full rounded-xl border bg-card pl-11 pr-4 focus-visible:outline-2 focus-visible:outline-primary"
          />
        </div>

        <div
          role="group"
          aria-label="View"
          className="inline-flex h-12 overflow-hidden rounded-xl border border-border bg-card"
        >
          {(
            [
              ["list", "List", List],
              ["timeline", "Timeline", GanttChart],
            ] as const
          ).map(([v, label, Icon]) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`flex flex-1 items-center justify-center gap-2 px-4 text-sm font-medium ${
                view === v ? "bg-primary text-white" : "hover:bg-muted"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {FILTERS.map((item) => (
          <button
            key={item}
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
            className={`rounded-full border border-border px-4 py-2 text-sm shadow-sm ${
              filter === item ? "bg-primary text-white" : "bg-card hover:bg-muted"
            }`}
          >
            {item}
            <span className="ml-2 opacity-70">{counts[item]}</span>
          </button>
        ))}
      </div>

      {/* Empty state */}
      {activities.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border py-14 text-center">
          <p className="font-medium">No works match your search</p>
          <p className="text-sm text-muted-foreground">
            Try a different road or area, or show all activities.
          </p>
          <button
            onClick={clearAll}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:bg-muted"
          >
            <X className="size-4" /> Clear search and filters
          </button>
        </div>
      )}

{/* Timeline view */}
{view === "timeline" && activities.length > 0 && (
<ProjectTimeline/>

)}

      {/* List view */}
      {view === "list" && (
        <div className="flex flex-col gap-4">
          {activities.map((item) => {
            const open = openId === item.id;
            const start = toTime(item.startDate);
            const end = toTime(item.endDate);
            const span = Math.max(1, (end - start) / DAY + 1);
            const done = Math.min(100, Math.max(0, (((today - start) / DAY + 1) / span) * 100));

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
              >
                <button
                  aria-expanded={open}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex w-full justify-between gap-4 p-5 text-left focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLE[item.status].badge}`}
                      >
                        {item.status}
                      </span>
                      <span className="text-muted-foreground">
                        {fmt(item.startDate)} – {fmt(item.endDate)}
                      </span>
                      <span className="font-medium">{timing(item.status, start, end, today)}</span>
                    </div>

                    <h2 className="text-lg font-semibold leading-snug">{item.title}</h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <MapPin className="size-4 shrink-0" />
                        {item.location}
                      </span>
                      <span className="flex items-center gap-2">
                        <Clock3 className="size-4 shrink-0" />
                        {item.timeWindow}
                      </span>
                    </div>
                  </div>

                  <ChevronDown
                    className={`mt-2 size-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                  />
                </button>

                <div
                  id={`panel-${item.id}`}
                  className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${
                    open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <Details item={item} zones={zonesFor(item.location)} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Shared details panel ---------- */

function Details({
  item,
  zones,
}: {
  item: { roads: string; startDate: any; endDate: any; timeWindow: string; description: string };
  zones: { id: string; name: string }[];
}) {
  return (
    <div className="space-y-5 border-t p-5 text-sm">
      <div>
        <h3 className="font-semibold">Roads affected</h3>
        <p className="mt-1 flex items-center gap-2 text-muted-foreground">
          <Route className="size-4 shrink-0" />
          {item.roads}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <h3 className="font-semibold">Dates</h3>
          <p className="mt-1 text-muted-foreground">
            {fmt(item.startDate, true)} to {fmt(item.endDate, true)}
          </p>
        </div>
        <div>
          <h3 className="font-semibold">Working hours</h3>
          <p className="mt-1 flex items-center gap-2 text-muted-foreground">
            <Clock3 className="size-4 shrink-0" />
            {item.timeWindow}
          </p>
        </div>
      </div>

      <div>
        <h3 className="font-semibold">What is happening</h3>
        <p className="mt-1 max-w-prose leading-relaxed text-muted-foreground">{item.description}</p>
      </div>

      {zones.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {zones.map((zone) => (
            <Link
              key={zone.id}
              href={`/map?zone=${zone.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
            >
              <MapPin className="size-4" />
              View {zone.name} on map
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Timeline view ---------- */

function Timeline({
  items,
  today,
  openId,
  onSelect,
  zonesFor,
}: {
  items: any[];
  today: number;
  openId: string | null;
  onSelect: (id: string) => void;
  zonesFor: (location: string) => { id: string; name: string }[];
}) {
  const FROM = -21; // days before today
  const SPAN = 63; // total days shown (9 weeks)
  const pct = (n: number) => Math.max(0, Math.min(100, ((n - FROM) / SPAN) * 100));
  const todayPct = pct(0);
  const selected = items.find((i) => i.id === openId);

  return (
    <section
      aria-label="Timeline of works"
      className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-5"
    >
      <div className="mb-2 flex justify-between text-xs text-muted-foreground">
        <span>{fmt(new Date(today + FROM * DAY))}</span>
        <span>{fmt(new Date(today + (FROM + SPAN / 2) * DAY))}</span>
        <span>{fmt(new Date(today + (FROM + SPAN) * DAY))}</span>
      </div>

      <div className="relative">
        {/* Today marker */}
        <div
          className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 bg-red-500"
          style={{ left: `${todayPct}%` }}
        >
          <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[11px] font-semibold text-red-500">
            Today
          </span>
        </div>

        <ul className="flex flex-col gap-4 pt-4">
          {items.map((item) => {
            const s = daysFrom(today, toTime(item.startDate));
            const e = daysFrom(today, toTime(item.endDate)) + 1;
            const left = pct(s);
            const width = Math.max(pct(e) - left, 1.5);
            const outside = e < FROM || s > FROM + SPAN;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onSelect(item.id)}
                  aria-pressed={openId === item.id}
                  className="block w-full text-left"
                >
                  <span className="block truncate text-sm font-medium">
                    {item.title}{" "}
                    <span className="font-normal text-muted-foreground">· {item.location}</span>
                  </span>
                  <span className="relative mt-1.5 block h-5 rounded-md bg-muted">
                    {!outside && (
                      <span
                        className={`absolute inset-y-0.5 rounded ${STATUS_STYLE[item.status].bar} ${
                          openId === item.id ? "ring-2 ring-primary ring-offset-1" : ""
                        } ${item.status === "Completed" ? "opacity-60" : ""}`}
                        style={{ left: `${left}%`, width: `${width}%` }}
                      />
                    )}
                    {outside && (
                      <span className="absolute inset-0 flex items-center px-2 text-[11px] text-muted-foreground">
                        {fmt(item.startDate)} – {fmt(item.endDate)} (outside this range)
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
        {(["Ongoing", "Upcoming", "Completed"] as Status[]).map((s) => (
          <span key={s} className="flex items-center gap-2">
            <span className={`size-2.5 rounded-sm ${STATUS_STYLE[s].bar}`} />
            {s}
          </span>
        ))}
      </div>

      {selected && (
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <div className="flex items-start justify-between gap-3 bg-muted/50 px-5 py-3">
            <h2 className="font-semibold">{selected.title}</h2>
            <button aria-label="Close details" onClick={() => onSelect(selected.id)}>
              <X className="size-4" />
            </button>
          </div>
          <Details item={selected} zones={zonesFor(selected.location)} />
        </div>
      )}
    </section>
  );
}