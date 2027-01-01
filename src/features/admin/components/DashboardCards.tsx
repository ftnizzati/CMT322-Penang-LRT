"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CalendarClock, FileEdit, HardHat, Plus, Clock3, MapPin } from "lucide-react";

import Skeleton from "@/components/shared/Skeleton";
import { getAdminAnnouncements } from "@/features/announcements/server";
import { useProjectData } from "@/features/community/useProjectData";
import type { Announcement } from "@/types";

import ComplaintAnalytics from "./ComplaintAnalytics";
import RecentActivity from "./RecentActivity";
import QuickActions from "./QuickActions";

// Adjust these to match your admin routes.
const ROUTES = {
  announcements: "/admin/announcements",
  createAnnouncement: "/admin/announcements/create",
  schedule: "/admin/schedules",
};

const DAY = 86_400_000;

const dayStart = (v: string | Date) => {
  const d = new Date(v);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function DashboardCards() {
  const { ready, activities } = useProjectData();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    getAdminAnnouncements().then(setAnnouncements).catch(() => setAnnouncements([]));
  }, []);

  const today = useMemo(() => dayStart(new Date()), []);
  const [selected, setSelected] = useState(0); // 0 = today, 1 = tomorrow ...

  const attention = useMemo(() => {
    const urgentLive = announcements.filter((a) => a.status === "Published" && a.urgent).length;
    const drafts = announcements.filter((a) => a.status === "Draft").length;
    const ongoing = activities.filter((a) => a.status === "Ongoing").length;
    const soon = activities.filter((a) => {
      const n = (dayStart(a.startDate) - today) / DAY;
      return a.status === "Upcoming" && n <= 7;
    }).length;
    return { urgentLive, drafts, ongoing, soon };
  }, [announcements, activities, today]);

  const week = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => {
        const t = today + i * DAY;
        const items = activities.filter(
          (a) => dayStart(a.startDate) <= t && t <= dayStart(a.endDate)
        );
        return { i, t, items };
      }),
    [activities, today]
  );

  if (!ready) return <Skeleton className="h-96" />;

  const picked = week[selected];
  const pickedLabel =
    selected === 0
      ? "Today"
      : new Date(picked.t).toLocaleDateString("en-MY", { weekday: "long", day: "numeric", month: "short" });

  const alerts = [
    {
      key: "urgent",
      icon: AlertTriangle,
      value: attention.urgentLive,
      label: "Urgent notices live",
      hint: "Visible to the public now",
      href: ROUTES.announcements,
      tone: "red",
    },
    {
      key: "drafts",
      icon: FileEdit,
      value: attention.drafts,
      label: "Drafts to publish",
      hint: "Not visible to the public yet",
      href: ROUTES.announcements,
      tone: "amber",
    },
    {
      key: "ongoing",
      icon: HardHat,
      value: attention.ongoing,
      label: "Works happening now",
      hint: "Ongoing construction activities",
      href: ROUTES.schedule,
      tone: "green",
    },
    {
      key: "soon",
      icon: CalendarClock,
      value: attention.soon,
      label: "Starting within 7 days",
      hint: "Check notices are published",
      href: ROUTES.schedule,
      tone: "blue",
    },
  ] as const;

  const TONE: Record<string, string> = {
    red: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
    amber: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    green: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
    blue: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{greeting()}, Admin</h1>
          <p className="mt-2 text-muted-foreground">
            {new Date().toLocaleDateString("en-MY", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
            . Here is what needs your attention on the Mutiara Line.
          </p>
        </div>
        <Link href={ROUTES.createAnnouncement} className="btn btn-primary">
          <Plus className="size-4" />
          Create Announcement
        </Link>
      </div>

      {/* Needs attention */}
      <section aria-label="Needs attention" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {alerts.map(({ key, icon: Icon, value, label, hint, href, tone }) => (
          <Link
            key={key}
            href={href}
            className={`group flex min-w-0 items-center gap-2.5 rounded-xl border bg-card p-3 shadow-xs transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
              value === 0 ? "opacity-70" : ""
            }`}
          >
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${TONE[tone]}`}>
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="shrink-0 text-xl font-bold leading-none">{value}</span>
            <span className="min-w-0 flex-1 text-right">
              <span className="block text-xs font-semibold leading-tight" title={label}>{label}</span>
              <span className="mt-1 block text-[10px] leading-tight text-muted-foreground">
                {value === 0 ? "Nothing to do" : hint}
              </span>
            </span>
          </Link>
        ))}
      </section>

      {/* This week's works */}
      <section aria-label="Works this week" className="rounded-xl border bg-card p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Works this week</h2>
          <Link href={ROUTES.schedule} className="text-sm text-secondary hover:underline">
            Open full schedule
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-2" role="group" aria-label="Pick a day">
          {week.map(({ i, t, items }) => {
            const d = new Date(t);
            const active = selected === i;
            return (
              <button
                key={i}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(i)}
                className={`flex flex-col items-center rounded-lg border py-2 transition focus-visible:outline-2 focus-visible:outline-primary ${
                  active ? "border-primary bg-primary text-white" : "border-border hover:bg-muted"
                }`}
              >
                <span className="text-xs opacity-80">
                  {i === 0 ? "Today" : d.toLocaleDateString("en-MY", { weekday: "short" })}
                </span>
                <span className="text-lg font-bold">{d.getDate()}</span>
                <span
                  className={`mt-1 rounded-full px-2 text-xs font-medium ${
                    active
                      ? "bg-white/25"
                      : items.length
                        ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
                        : "text-muted-foreground"
                  }`}
                >
                  {items.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 border-t pt-4" aria-live="polite">
          <h3 className="text-sm font-semibold">
            {pickedLabel}: {picked.items.length} {picked.items.length === 1 ? "activity" : "activities"}
          </h3>

          {picked.items.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">No works scheduled for this day.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {picked.items.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-col gap-1 rounded-lg border border-border p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-medium">{a.title}</span>
                  <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3.5" />
                      {a.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock3 className="size-3.5" />
                      {a.timeWindow}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <ComplaintAnalytics />
        <RecentActivity />
      </div>

      <QuickActions />
    </div>
  );
}