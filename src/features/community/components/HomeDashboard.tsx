"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Activity, Announcement, Closure, UrgentNotice } from "@/types";
import Hero from "./Hero";
import HomeAlerts from "./HomeAlerts";
import LatestUpdates from "./LatestUpdates";
import ActivityList from "./ActivityList";
import ProjectTimeline from "./ProjectTimeline";
import StatusSummary from "./StatusSummary";
import AboutMutiaraLine from "./AboutMutiaraLine";

export default function HomeDashboard({
  closures,
  announcements,
  activities,
  urgentNotices,
  areas,
}: {
  closures: Closure[];
  announcements: Announcement[];
  activities: Activity[];
  urgentNotices: UrgentNotice[];
  areas: string[];
}) {
  const [area, setArea] = useState("all");

  // Filter items by area. If the selected area is "all", all items are included.
  const inArea = (item: { area?: string }) =>
    area === "all" || !item.area || item.area === area;

  const scope = area === "all" ? "any area" : area;

  const visibleNotices = urgentNotices.filter(inArea);
  const visibleClosures = closures.filter((c) => area === "all" || c.area === area);

  
  const nonUrgentAnnouncements = announcements.filter(
    (item) => !item.urgent && inArea(item)
  );

  const visibleAnnouncements = nonUrgentAnnouncements.slice(0, 4);

  const visibleActivities = activities
    .filter((a) => a.status !== "Completed" && inArea(a)) // also copies the array
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "Ongoing" ? -1 : 1;
      return a.status === "Ongoing"
        ? a.endDate.localeCompare(b.endDate)
        : a.startDate.localeCompare(b.startDate);
    })
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      <Hero />

      {/*<QuickActions />*/}

      {/*<div className="flex flex-col gap-6">
        <ClosureMap closures={closures} selectedArea={area} onSelectArea={setArea} />
      </div>*/}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="area-filter" className="text-sm font-semibold text-foreground">
              Filter announcements & schedule by area:
            </label>
            <select
              id="area-filter"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">All areas</option>
              {areas.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {area !== "all" && (
            <button
              type="button"
              onClick={() => setArea("all")}
              className="text-xs font-medium text-muted-foreground hover:text-foreground underline"
            >
              Show all areas
            </button>
          )}
        </div>
        <StatusSummary
          closures={visibleClosures}
          urgentCount={visibleNotices.length}
          scope={scope}
        />
        {visibleNotices.length > 0 && <HomeAlerts area={area} notices={visibleNotices} />}
        <div className="grid gap-10">
        <LatestUpdates
          items={visibleAnnouncements}
          emptyMessage={`No standard announcements for ${scope}.`}
        />

          <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            <section
              aria-labelledby="upcoming-heading"
              className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6"
            >
              <div className="mb-2 flex items-center justify-between">
                <h2 id="upcoming-heading" className="text-xl font-bold text-primary md:text-2xl">
                  Upcoming Activities
                </h2>
                <Link
                  href="/schedule"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:text-link-hover hover:underline"
                >
                  Full schedule
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <ActivityList
                embedded
                items={visibleActivities}
                emptyMessage={`No ongoing or upcoming activities for ${scope}.`}
              />
            </section>

            <div className="flex min-w-0 flex-col gap-3">
              <AboutMutiaraLine />
              <ProjectTimeline />
              
            </div>
          </div>
        </div>
    </div>);
}
