"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  Clock3,
  GanttChart,
  List,
  MapPin,
  Plus,
  Route,
  Search,
  Settings2,
  X,
} from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { useSession } from "@/lib/useAppState";
import type { Activity } from "@/types";

type Status = Activity["status"];
type Filter = "All" | Status;
type View = "list" | "timeline";

const filters: Filter[] = ["All", "Ongoing", "Upcoming", "Completed"];

const statusStyle: Record<Status, { badge: string; dot: string; line: string }> = {
  Ongoing: { badge: "bg-success-soft text-success", dot: "bg-success", line: "bg-success" },
  Upcoming: { badge: "bg-status-upcoming-bg text-status-upcoming-fg", dot: "bg-secondary", line: "bg-secondary" },
  Completed: { badge: "bg-muted text-muted-foreground", dot: "bg-muted-foreground", line: "bg-muted-foreground" },
};

const dayMs = 86_400_000;

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function toTime(value: string) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
  });
}

function timing(item: Activity, today: number) {
  const start = toTime(item.startDate);
  const end = toTime(item.endDate);
  const days = (time: number) => Math.max(0, Math.round((time - today) / dayMs));

  if (item.status === "Upcoming") {
    const remaining = days(start);
    return remaining === 0 ? "Starts today" : remaining === 1 ? "Starts tomorrow" : `Starts in ${remaining} days`;
  }
  if (item.status === "Ongoing") {
    const remaining = days(end);
    return remaining === 0 ? "Ends today" : remaining === 1 ? "Ends tomorrow" : `Ends in ${remaining} days`;
  }
  return "Completed";
}

export default function ScheduleManagement() {
  const { ready, state } = useSession();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");
  const [view, setView] = useState<View>("list");
  const [openId, setOpenId] = useState<string | null>(null);

  const today = useMemo(() => startOfToday(), []);
  const all = useMemo(() => state?.activities ?? [], [state?.activities]);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { All: all.length, Ongoing: 0, Upcoming: 0, Completed: 0 };
    all.forEach((item) => {
      result[item.status] += 1;
    });
    return result;
  }, [all]);

  const schedules = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const statusOrder: Record<Status, number> = { Ongoing: 0, Upcoming: 1, Completed: 2 };

    return all
      .filter((item) => {
        const searchable = [item.title, item.location, item.roads, item.description].join(" ").toLowerCase();
        return (!keyword || searchable.includes(keyword)) && (filter === "All" || item.status === filter);
      })
      .sort(
        (a, b) =>
          statusOrder[a.status] - statusOrder[b.status] ||
          toTime(a.startDate) - toTime(b.startDate),
      );
  }, [all, query, filter]);

  const zonesFor = (location: string) => {
    const parts = location
      .split(/[\/,]/)
      .map((part) => part.trim().toLowerCase())
      .filter(Boolean);

    return (state?.zones ?? []).filter((zone) => {
      const name = zone.name.toLowerCase();
      return parts.some((part) => name.includes(part) || part.includes(name));
    });
  };

  if (!ready) {
    return (
      <div className="flex flex-col gap-6">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const clearAll = () => {
    setQuery("");
    setFilter("All");
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-secondary">Staff console</p>
          <h1 className="mt-2 text-2xl font-bold md:text-3xl">Project Schedule</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review project activities and manage schedules in the same public schedule view.
          </p>
        </div>
        <Link href="/admin/schedules/create" className="btn btn-primary shrink-0">
          <Plus className="size-4" aria-hidden="true" />
          Add Schedule
        </Link>
      </div>

      <section className="rounded-2xl border border-border bg-card p-4 shadow-xs md:p-5" aria-label="Schedule tools">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search schedule"
              placeholder="Search activity, location or road"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-12 w-full rounded-xl border border-border bg-background pl-12 pr-11 text-sm outline-none transition focus:border-ring [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground hover:bg-muted"
                aria-label="Clear search"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="inline-flex h-12 rounded-xl border border-border bg-background p-1" role="group" aria-label="Schedule view">
            {([
              ["list", "List", List],
              ["timeline", "Timeline", GanttChart],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition ${
                  view === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by status">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                filter === item
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              {item}
              <span className="ml-2 opacity-70">{counts[item]}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-semibold text-foreground">{schedules.length}</span>{" "}
          {schedules.length === 1 ? "activity" : "activities"}
        </p>
        {(query || filter !== "All") && (
          <button type="button" onClick={clearAll} className="text-sm font-semibold text-link hover:text-link-hover hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {schedules.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <h2 className="text-xl">No activities found</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try another road or area, or show all activities.</p>
          <button type="button" onClick={clearAll} className="btn btn-outline mt-5">
            Reset filters
          </button>
        </section>
      ) : view === "timeline" ? (
        <ScheduleTimeline
          activities={schedules}
          today={today}
          openId={openId}
          onSelect={(id) => setOpenId(openId === id ? null : id)}
          zonesFor={zonesFor}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {schedules.map((item) => {
            const open = openId === item.id;
            return (
              <ScheduleCard
                key={item.id}
                item={item}
                today={today}
                open={open}
                zones={zonesFor(item.location)}
                onToggle={() => setOpenId(open ? null : item.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function ScheduleCard({
  item,
  today,
  open,
  zones,
  onToggle,
}: {
  item: Activity;
  today: number;
  open: boolean;
  zones: { id: string; name: string }[];
  onToggle: () => void;
}) {
  const style = statusStyle[item.status];

  return (
    <article className={`group overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${open ? "border-primary/30 ring-1 ring-primary/10" : "border-border"}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`schedule-details-${item.id}`}
        onClick={onToggle}
        className="flex w-full items-start gap-4 p-5 text-left outline-none md:p-6"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.badge}`}>
              <span className={`size-1.5 rounded-full ${style.dot}`} />
              {item.status}
            </span>
            <span className="text-xs font-medium text-muted-foreground">{timing(item, today)}</span>
            <span className="text-xs text-muted-foreground">{formatDate(item.startDate)} – {formatDate(item.endDate)}</span>
          </div>
          <h2 className="mt-3 text-lg leading-snug transition-colors group-hover:text-primary md:text-xl">{item.title}</h2>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><MapPin className="size-4 shrink-0" aria-hidden="true" />{item.location}</span>
            <span className="flex items-center gap-1.5"><Clock3 className="size-4 shrink-0" aria-hidden="true" />{item.timeWindow}</span>
          </div>
          {!open && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>}
        </div>
        <div className={`grid size-10 shrink-0 place-items-center rounded-full border border-border transition ${open ? "rotate-180 bg-primary text-primary-foreground" : "text-muted-foreground group-hover:border-primary/30 group-hover:text-primary"}`}>
          <ChevronDown className="size-5" aria-hidden="true" />
        </div>
      </button>

      <div className={`grid transition-[grid-template-rows] duration-200 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          <ScheduleDetails item={item} zones={zones} />
        </div>
      </div>
    </article>
  );
}

function ScheduleDetails({ item, zones }: { item: Activity; zones: { id: string; name: string }[] }) {
  return (
    <div id={`schedule-details-${item.id}`} className="border-t border-border px-5 py-5 md:px-6">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold">Roads affected</h3>
          <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground"><Route className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{item.roads}</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Working hours</h3>
          <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground"><Clock3 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{item.timeWindow}</p>
        </div>
      </div>
      <div className="mt-5">
        <h3 className="text-sm font-semibold">What is happening</h3>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">{item.description}</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {zones.map((zone) => (
          <Link key={zone.id} href={`/map?zone=${zone.id}`} className="btn btn-primary">
            <MapPin className="size-4" aria-hidden="true" /> View {zone.name} on map
          </Link>
        ))}
        <Link href={`/admin/schedules/${item.id}`} className="btn btn-outline">
          <Settings2 className="size-4" aria-hidden="true" />
          Manage
        </Link>
      </div>
    </div>
  );
}

function ScheduleTimeline({
  activities,
  today,
  openId,
  onSelect,
  zonesFor,
}: {
  activities: Activity[];
  today: number;
  openId: string | null;
  onSelect: (id: string) => void;
  zonesFor: (location: string) => { id: string; name: string }[];
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-xs md:p-6" aria-label="Activity timeline">
      <ol className="space-y-3">
        {activities.map((item) => {
          const open = openId === item.id;
          const style = statusStyle[item.status];
          return (
            <li key={item.id} className="grid grid-cols-[18px_1fr] gap-3">
              <div className="relative flex justify-center">
                <span className={`absolute top-5 bottom-[-12px] w-px ${style.line}`} />
                <span className={`relative mt-5 size-3 rounded-full ring-4 ring-card ${style.dot}`} />
              </div>
              <div className={`mb-1 overflow-hidden rounded-xl border transition ${open ? "border-primary/30 shadow-sm" : "border-border"}`}>
                <button type="button" onClick={() => onSelect(item.id)} aria-expanded={open} className="w-full p-4 text-left hover:bg-muted/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${style.badge}`}>{item.status}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(item.startDate)} – {formatDate(item.endDate)}</span>
                  </div>
                  <h2 className="mt-2 font-semibold">{item.title}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4" aria-hidden="true" />{item.location}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{timing(item, today)}</p>
                </button>
                {open && <ScheduleDetails item={item} zones={zonesFor(item.location)} />}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
