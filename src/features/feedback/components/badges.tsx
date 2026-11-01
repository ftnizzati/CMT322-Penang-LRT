import type { FeedbackCategory, FeedbackStatus } from "@/types";

const statusStyle: Record<FeedbackStatus, string> = {
  Received: "bg-primary/10 text-primary",
  "Under Review": "bg-status-ongoing-bg text-status-ongoing-fg",
  "In Progress": "bg-status-upcoming-bg text-status-upcoming-fg",
  Resolved: "bg-status-completed-bg text-status-completed-fg",
};

export function StatusBadge({ status }: { status: FeedbackStatus }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ${statusStyle[status]}`}>{status}</span>
  );
}

export function CategoryBadge({ category }: { category: FeedbackCategory }) {
  return (
    <span className="inline-block whitespace-nowrap rounded bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">
      {category}
    </span>
  );
}
