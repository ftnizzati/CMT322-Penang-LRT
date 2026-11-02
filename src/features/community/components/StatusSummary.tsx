import { Ban, CalendarClock, TriangleAlert } from "lucide-react";
import type { Closure } from "@/types";

export default function StatusSummary({
  closures,
  urgentCount,
  scope,
}: {
  closures: Closure[];
  urgentCount: number;
  scope: string;
}) {
  const active = closures.filter((c) => c.status === "ongoing").length;
  const upcoming = closures.filter((c) => c.status === "upcoming").length;

  const stats = [
    {
      label: "Urgent notices",
      value: urgentCount,
      icon: TriangleAlert,
      style: "bg-warn/15 text-warn-foreground",
    },
    {
      label: "Active closures & access changes",
      value: active,
      icon: Ban,
      style: "bg-danger-soft text-danger",
    },
    {
      label: "Starting soon",
      value: upcoming,
      icon: CalendarClock,
      style: "bg-accent text-accent-foreground",
    },
  ];

  return (
    <section aria-label={`Status summary for ${scope}`}>
      <dl className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, style }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
          >
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${style}`}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <dd className="text-2xl font-bold leading-none text-foreground">{value}</dd>
              <dt className="mt-1 text-sm text-muted-foreground">{label}</dt>
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}