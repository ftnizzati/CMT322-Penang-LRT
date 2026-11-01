import { CornerDownRight, FilePlus2, Megaphone, RefreshCw, UserCheck } from "lucide-react";
import { formatDateTime } from "@/lib/datetime";
import type { TimelineEvent, TimelineEventType } from "@/types";
import { StatusBadge } from "./badges";

const icon: Record<TimelineEventType, typeof Megaphone> = {
  submitted: FilePlus2,
  assigned: UserCheck,
  status: RefreshCw,
  response: Megaphone,
  followup: CornerDownRight,
};

function heading(event: TimelineEvent) {
  switch (event.type) {
    case "submitted":
      return "Complaint submitted";
    case "assigned":
      return "Assigned to a project officer";
    case "status":
      return "Status updated";
    case "response":
      return "Official response";
    case "followup":
      return "Follow-up message";
  }
}

/** History of everything that happened to a complaint, oldest first. */
export default function Timeline({ events }: { events: TimelineEvent[] }) {
  const ordered = [...events].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());

  return (
    <ol className="flex flex-col">
      {ordered.map((event, index) => {
        const Icon = icon[event.type];
        const last = index === ordered.length - 1;
        const official = event.type === "response";

        return (
          <li key={event.id} className="relative flex gap-3 pb-6 last:pb-0">
            {!last && <span aria-hidden="true" className="absolute left-4 top-8 -ml-px h-[calc(100%-2rem)] w-0.5 bg-border" />}
            <span
              className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${
                official ? "bg-secondary text-white" : "bg-muted text-muted-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="text-sm font-semibold text-foreground">{heading(event)}</p>
                {event.status && event.type !== "submitted" && <StatusBadge status={event.status} />}
                {last && ordered.length > 1 && (
                  <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary">Latest</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {event.by} · <time dateTime={event.at}>{formatDateTime(event.at)}</time>
              </p>
              {event.message && event.type !== "assigned" && (
                <p
                  className={`whitespace-pre-line rounded-lg px-3 py-2 text-sm leading-relaxed ${
                    official ? "border border-secondary/30 bg-accent text-accent-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {event.message}
                </p>
              )}
              {event.type === "assigned" && event.message && <p className="text-sm text-muted-foreground">{event.message}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
