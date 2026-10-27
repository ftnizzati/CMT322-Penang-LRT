
import type { Activity } from "@/types";
import { formatRange } from "@/lib/format";

const badgeStyle: Record<Activity["status"], string> = {
  Ongoing: "bg-status-ongoing-bg text-status-ongoing-fg",
  Upcoming: "bg-status-upcoming-bg text-status-upcoming-fg",
  Completed: "bg-status-completed-bg text-status-completed-fg",
};

export default function ActivityList({
  items,
  emptyMessage = "No upcoming activities.",
}: {
  items: Activity[];
  emptyMessage?: string;
}) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  const groups = [
    {
      status: "Ongoing" as const,
      activities: items.filter((a) => a.status === "Ongoing"),
    },
    {
      status: "Upcoming" as const,
      activities: items.filter((a) => a.status === "Upcoming"),
    },
  ].filter((group) => group.activities.length > 0);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      {groups.map((group) => (
        <section key={group.status}>
          <div className="flex items-center gap-2 border-b border-border px-5 py-3">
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

          <ul className="divide-y divide-border px-5">
            {group.activities.map((a) => (
              <li key={a.id} className="flex min-w-0 flex-col gap-1 py-4">
                <p className="text-base font-semibold text-foreground">
                  {a.title}
                </p>
                <p className="text-sm font-normal text-muted-foreground">
                  {formatRange(a.startDate, a.endDate)} · {a.timeWindow}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}