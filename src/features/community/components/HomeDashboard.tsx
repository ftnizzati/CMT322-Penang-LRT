"use client";

import { useState } from "react";
import type { Activity, Announcement, Closure, UrgentNotice } from "@/types";
import SectionHeader from "@/components/SectionHeader";
import Hero from "./Hero";
import ClosureMap from "./ClosureMap";
import HomeAlerts from "./HomeAlerts";
import LatestUpdates  from "./LatestUpdates";
import ActivityList from "./ActivityList";
import QuickActions from "./QuickActions";
import StatusSummary from "./StatusSummary";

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
    .sort((a, b) =>
      a.status === b.status
        ? (a.status === "Ongoing"
            ? a.endDate.localeCompare(b.endDate)
            : a.startDate.localeCompare(b.startDate))
        : a.status === "Ongoing" ? -1 : 1
    )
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

        {/* Upcoming activities */}
        <div className="flex flex-col">
          <SectionHeader
            title="Upcoming activities"
            href="/schedule"
            linkLabel="Full schedule"
          />

          <ActivityList
            items={visibleActivities}
            emptyMessage={`No ongoing or upcoming activities for ${scope}.`}
          />
        </div>
        </div>
    </div>);
}
