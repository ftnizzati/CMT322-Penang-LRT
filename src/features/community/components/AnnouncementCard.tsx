import { Announcement } from "@/types";
import { formatDate } from "@/lib/format";
import { CalendarDays, MapPin, Megaphone, TriangleAlert } from 'lucide-react'

const badgeStyle: Record<Announcement["category"], string> = {
  'General Announcement': 'bg-primary/10 text-primary',
  'Construction Schedule': 'bg-accent text-accent-foreground',
  'Road Closure': 'bg-destructive/10 text-destructive',
  'Pedestrian Access': 'bg-secondary/15 text-accent-foreground',
  'Business Access': 'bg-warn/25 text-warn-foreground',
};

export default function AnnouncementCard({ item }: { item: Announcement }) {
  return (
    <article className="flex flex-col gap-2 rounded-xl border bg-card p-5 shadow-xs border-border">
        <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${badgeStyle[item.category]}`}>
          {item.category}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
          <Megaphone className="size-3" aria-hidden="true" />
          Official
        </span>
      </div>
      <h3 className="text-lg text-pretty font-semibold leading-snug text-foreground">{item.title}</h3>
      <dl className="mt-auto grid gap-1.5 text-xs text-muted-foreground sm:grid-cols-2">
        <div className="flex items-center gap-1.5">
          <MapPin
            className="size-3.5 shrink-0 text-gray-500"
            aria-hidden="true"
          />
          <p className="text-xs text-gray-500">
            {item.affectedArea}
          </p>
        </div>

        <div className="flex items-start gap-1.5">
          <CalendarDays className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Published</dt>
          <dd>
            <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
          </dd>
        </div>
      </dl>
       
    </article>
  );
}