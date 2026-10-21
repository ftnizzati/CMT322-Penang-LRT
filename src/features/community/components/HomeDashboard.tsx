"use client";

import { useState } from "react";
import type { Activity, Announcement, Closure, UrgentNotice } from "@/types";
import SectionHeader from "@/components/SectionHeader";
import Hero from "./Hero";
import ClosureMap from "./ClosureMap";
import HomeAlerts from "./HomeAlerts";
import AnnouncementCard from "./AnnouncementCard";
import ActivityList from "./ActivityList";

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

  // Items without an area are project-wide, so they show under every filter.
  const inArea = (item: { area?: string }) =>
    area === "all" || !item.area || item.area === area;

  const scope = area === "all" ? "any area" : area;

  // 1. Filter urgent notices based on selected area
  const visibleNotices = urgentNotices.filter(inArea);

  // 2. Filter out urgent announcements from the main grid to prevent duplication
  const nonUrgentAnnouncements = announcements.filter(
    (item) => !item.urgent && inArea(item)
  );

  const visibleAnnouncements = nonUrgentAnnouncements.slice(0, 4);

  const visibleActivities = activities
    .filter((a) => a.status !== "Completed")
    .filter(inArea)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-6">
      {/* Hero Section */}
      <Hero map={<ClosureMap closures={closures} selectedArea={area} onSelectArea={setArea} />} />

      {/* Urgent Alerts Section */}
      {visibleNotices.length > 0 && (
        <HomeAlerts
          area={area}
          notices={visibleNotices}
        />
      )}

      {/* Main Content Grid with Integrated Filter Header */}
      <div className="flex flex-col gap-6">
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

        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          {/* Latest Announcements */}
          <section aria-labelledby="latest-heading" className="flex flex-col">
            <SectionHeader
              title="Latest announcements"
              href="/announcements"
              linkLabel="All announcements"
            />
            {visibleAnnouncements.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No standard announcements for {scope}.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visibleAnnouncements.map((a) => (
                  <AnnouncementCard key={a.id} item={a} />
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Activities */}
          <section className="flex flex-col">
            <SectionHeader
              title="Upcoming activities"
              href="/schedule"
              linkLabel="Full schedule"
            />
            <ActivityList
              items={visibleActivities}
              emptyMessage={`No ongoing or upcoming activities for ${scope}.`}
            />
          </section>
        </div>
      </div>
    </div>
  );
}