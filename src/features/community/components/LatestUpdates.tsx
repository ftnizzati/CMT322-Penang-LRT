import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import type { Announcement } from "@/types";
import { formatDayMonth } from "@/lib/format";

const pillStyle: Record<Announcement["category"], string> = {
  "Road Closure": "bg-danger-soft text-danger",
  "Pedestrian Access": "bg-accent text-accent-foreground",
  "Business Access": "bg-warning-soft text-warn-foreground",
  "Construction Schedule": "bg-info-soft text-info",
  "General Announcement": "bg-success-soft text-success",
};

export default function LatestUpdates({
  items,
  emptyMessage,
}: {
  items: Announcement[];
  emptyMessage: string;
}) {
  return (
    <section
      aria-labelledby="latest-updates-heading"
      className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 id="latest-updates-heading" className="text-xl font-bold text-primary md:text-2xl">
          Latest Updates
        </h2>
        <Link
          href="/announcements"
          className="inline-flex items-center gap-1 text-sm font-semibold text-link hover:text-link-hover hover:underline"
        >
          View all
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => {
            const { day, month } = formatDayMonth(item.publishedAt);
            return (
              <li key={item.id}>
                <Link
                  href={`/announcements?q=${encodeURIComponent(item.title)}`}
                  className="group -mx-2 flex items-center gap-4 rounded-xl px-2 py-4 transition-colors hover:bg-muted/50"
                >
                  {/* Date badge */}
                  <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-muted md:size-16">
                    <span className="text-lg font-bold leading-none text-foreground md:text-xl">{day}</span>
                    <span className="mt-0.5 text-xs text-muted-foreground">{month}</span>
                  </div>

                  {/* Category pill + text */}
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-row md:items-center md:gap-5">
                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1 text-xs font-semibold md:w-36 md:text-center ${pillStyle[item.category]}`}
                    >
                      {item.category}
                    </span>

                    <div className="min-w-0">
                      <h3 className="text-base font-semibold leading-snug text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    className="size-5 shrink-0 text-link transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}