import { Announcement } from "@/types";
import { formatDate } from "@/lib/format";

const badgeStyle: Record<Announcement["category"], string> = {
  "Road closure": "bg-danger/10 text-danger",
  Pedestrian: "bg-teal/10 text-teal",
  Business: "bg-warn/10 text-amber-800",
  General: "bg-gray-100 text-gray-700",
};

export default function AnnouncementCard({ item }: { item: Announcement }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-xs border-border">
      <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${badgeStyle[item.category]}`}>
        {item.category}
      </span>
      <h3 className="mt-2 font-semibold text-gray-900">{item.title}</h3>
      <p className="mt-1 text-sm text-gray-500">
        {item.area}, {formatDate(item.date)}
      </p>
    </article>
  );
}