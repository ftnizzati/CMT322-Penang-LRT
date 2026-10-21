import { Activity } from "@/types";
import { formatRange } from "@/lib/format";
import { Clock } from "lucide-react";

type ActivityStatus = "Ongoing" | "Upcoming" | "Completed";

const badgeStyle: Record<Activity["status"], string> = {
  "Ongoing": "bg-amber-100 text-amber-800",
  "Upcoming": "bg-teal/10 text-teal",
  "Completed": "bg-gray-100 text-gray-700",
};

export default function ActivityList({ items }: { items: Activity[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500">No upcoming activities.</p>;
  }

  const today = new Date().toISOString().slice(0, 10);

  const getActivityStatus = (startDate: string, endDate: string): ActivityStatus => {
    if (today > endDate) return "Completed";
    if (today < startDate) return "Upcoming";
    return "Ongoing";
  };

  return (
    <ul className="rounded-xl border border-border bg-card shadow-xs p-5">
      {items
        .filter((a) => getActivityStatus(a.startDate, a.endDate) !== "Completed")
        .sort(
          (a, b) =>
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
        )
        
        .map((a) => (
          
          
        <li key={a.id} className="flex min-w-0 gap-3 p-4">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Clock className="size-4 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
          </span>
          
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-gray-900 text-sm">{a.title}</p>
              
              <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${badgeStyle[a.status]}`}>
                {a.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatRange(a.startDate, a.endDate)} . {a.timeWindow}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}