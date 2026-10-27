import Link from "next/link";
import type { Announcement } from "@/types";
import { formatDate } from "@/lib/format";
import { MapPin, TriangleAlert, CalendarDays } from "lucide-react";

const badgeStyle: Record<Announcement["category"], string> = {
  "General Announcement": "bg-primary/10 text-primary",
  "Construction Schedule": "bg-accent text-accent-foreground",
  "Road Closure": "bg-destructive/10 text-destructive",
  "Pedestrian Access": "bg-secondary/15 text-accent-foreground",
  "Business Access": "bg-warn/25 text-warn-foreground",
};

export default function AnnouncementCard({ item }: { item: Announcement }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${badgeStyle[item.category]}`}
        >
          {item.category}
        </span>

        {item.urgent && (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-warn-foreground">
            <TriangleAlert className="size-3.5" aria-hidden="true" />
            Urgent
          </span>
        )}
      </div>

      <h3 className="text-pretty text-lg font-bold leading-snug text-foreground">
        <Link
          href={`/announcements?q=${encodeURIComponent(item.title)}`}
          className="hover:underline"
        >
          {item.title}
        </Link>
      </h3>

      <p className="mt-auto flex items-start justify-between gap-x-3 text-sm font-normal text-muted-foreground">
        <span className="flex min-w-0 flex-1 items-start gap-1.5">
          <MapPin className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="break-words min-w-0">{item.affectedArea}</span>
        </span>
        <CalendarDays className="size-4 shrink-0 mt-0.5" aria-hidden="true" />
        <time className="shrink-0 whitespace-nowrap" dateTime={item.publishedAt}>
          {formatDate(item.publishedAt)}
        </time>
      </p>
    </article>
  );
}