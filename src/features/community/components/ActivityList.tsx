import { Activity } from "@/types";
import { formatRange } from "@/lib/format";
import { Clock } from "lucide-react";

export default function ActivityList({ items }: { items: Activity[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500">No upcoming activities.</p>;
  }

  return (
    <ul className="rounded-xl border border-border bg-card shadow-xs flex flex-col gap-4 p-5">
      {items.map((a) => (
        <li key={a.id} className="flex min-w-0 gap-3 p-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Clock className="size-4 text-slate-500" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900">{a.title}</p>
            <p className="text-sm text-gray-500">
              {formatRange(a.startDate, a.endDate)}, {a.area}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}