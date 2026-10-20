import { Activity } from "@/types";
import { formatRange } from "@/lib/format";

export default function ActivityList({ items }: { items: Activity[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500">No upcoming activities.</p>;
  }

  return (
    <ul className="divide-y rounded-xl border bg-white">
      {items.map((a) => (
        <li key={a.id} className="p-4">
          <p className="font-semibold text-gray-900">{a.title}</p>
          <p className="text-sm text-gray-500">
            {formatRange(a.startDate, a.endDate)}, {a.area}
          </p>
        </li>
      ))}
    </ul>
  );
}