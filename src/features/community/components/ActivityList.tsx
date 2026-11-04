import Link from "next/link";
import { CalendarDays, Clock, MapPin, Route } from "lucide-react";
import type { Activity } from "@/types";
import { daysFromToday, formatRange, inDays } from "@/lib/format";

const badgeStyle: Record<Activity["status"], string> = {
  Ongoing: "bg-status-ongoing-bg text-status-ongoing-fg",
  Upcoming: "bg-status-upcoming-bg text-status-upcoming-fg",
  Completed: "bg-status-completed-bg text-status-completed-fg",
};

function timingLabel(a: Activity) {
  return a.status === "Upcoming"
    ? `Starts ${inDays(daysFromToday(a.startDate))}`
    : `Ends ${inDays(daysFromToday(a.endDate))}`;
}

function placeLabel(a: Activity) {
  const showArea = a.area && !a.location.toLowerCase().includes(a.area.toLowerCase());
  return showArea ? `${a.area} · ${a.location}` : a.location;
}

export default function ActivityList({
  items,
  emptyMessage = "No upcoming activities.",
  embedded = false,
}: {
  items: Activity[];
  emptyMessage?: string;
  embedded?: boolean;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  const groups = [
    { status: "Ongoing" as const, activities: items.filter((a) => a.status === "Ongoing") },
    { status: "Upcoming" as const, activities: items.filter((a) => a.status === "Upcoming") },
  ].filter((group) => group.activities.length > 0);

  return (
    <div
      className={
        embedded
          ? "overflow-hidden"
          : "overflow-hidden rounded-xl border border-border bg-card shadow-xs"
      }
    >
      {groups.map((group, i) => (
        <section key={group.status} className={i > 0 ? "border-t border-border" : undefined}>
          <div className={`flex items-center gap-2 border-b border-border py-3 ${embedded ? "px-2" : "px-5"}`}>
            <span
              className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${badgeStyle[group.status]}`}
            >
              {group.status}
            </span>
            <span className="text-xs text-muted-foreground">
              {group.activities.length}{" "}
              {group.activities.length === 1 ? "activity" : "activities"}
            </span>
          </div>

          <ul className="divide-y divide-border">
            {group.activities.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/schedule?q=${encodeURIComponent(a.title)}`}
                  className={`flex min-w-0 flex-col gap-2 py-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-start sm:justify-between sm:gap-4 ${
                    embedded ? "-mx-2 rounded-xl px-4" : "px-5"
                  }`}
                >
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p className="text-base font-semibold text-foreground">{a.title}</p>

                    <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words">{placeLabel(a)}</span>
                    </p>

                    <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                      <Route className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 break-words">{a.roads}</span>
                    </p>

                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
                        {formatRange(a.startDate, a.endDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-4 shrink-0" aria-hidden="true" />
                        {a.timeWindow}
                      </span>
                    </p>
                  </div>

                  <span
                    className={`w-fit shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle[a.status]}`}
                  >
                    {timingLabel(a)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}