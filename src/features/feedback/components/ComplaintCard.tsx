import Link from "next/link";
import { CalendarDays, Clock, MapPin, UserRound } from "lucide-react";
import { formatDate } from "@/lib/format";
import { timeAgo } from "@/lib/datetime";
import type { Feedback } from "@/types";
import { STATUS_FLOW } from "../constants";
import { CategoryBadge, StatusBadge } from "./badges";

export function lastActivity(item: Feedback) {
  return item.timeline.reduce((latest, e) => (e.at > latest ? e.at : latest), item.submittedAt);
}

/** One complaint in a list (public history and staff list). */
export default function ComplaintCard({
  item,
  href,
  showOwner = false,
  ownerName,
}: {
  item: Feedback;
  href: string;
  showOwner?: boolean;
  ownerName?: string;
}) {
  const step = STATUS_FLOW.indexOf(item.status);

  return (
    <article className="relative flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow focus-within:shadow-md hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs font-medium text-muted-foreground">{item.ref}</span>
        <StatusBadge status={item.status} />
        <CategoryBadge category={item.category} />
        {item.unreadByUser && (
          <span className="inline-flex items-center gap-1 rounded bg-secondary px-2 py-0.5 text-xs font-medium text-white">
            <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
            New response
          </span>
        )}
      </div>

      <h3 className="text-lg font-semibold leading-snug text-foreground">
        <Link href={href} className="after:absolute after:inset-0 hover:underline">
          {item.title}
        </Link>
      </h3>

      <div className="flex gap-1" aria-hidden="true">
        {STATUS_FLOW.map((s, index) => (
          <span key={s} className={`h-1 flex-1 rounded-full ${index <= step ? (item.status === "Resolved" ? "bg-success" : "bg-secondary") : "bg-border"}`} />
        ))}
      </div>

      <dl className={`grid gap-1.5 text-xs text-muted-foreground sm:grid-cols-2 ${showOwner ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Location</dt>
          <dd className="truncate">{item.location}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Submitted</dt>
          <dd>{showOwner ? `${item.userName} · ` : ""}{formatDate(item.submittedAt)}</dd>
        </div>
        {showOwner && (
          <div className="flex items-center gap-1.5">
            <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
            <dt className="sr-only">Handled by</dt>
            <dd className={ownerName ? "truncate" : "truncate font-medium text-warn-foreground"}>{ownerName ?? "Not assigned"}</dd>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          <dt className="sr-only">Last update</dt>
          <dd>Updated {timeAgo(lastActivity(item))}</dd>
        </div>
      </dl>
    </article>
  );
}
