import { BadgeCheck, Flag } from "lucide-react";
import type { ForumCategory } from "@/types";

const style: Record<ForumCategory, string> = {
  "Traffic & Routes": "bg-destructive/10 text-destructive",
  "Local Businesses": "bg-warn/25 text-warn-foreground",
  "Noise & Environment": "bg-accent text-accent-foreground",
  Safety: "bg-secondary/15 text-accent-foreground",
  "General Discussion": "bg-primary/10 text-primary",
};

export function ForumCategoryBadge({ category }: { category: ForumCategory }) {
  return <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ${style[category]}`}>{category}</span>;
}

export function TeamBadge({ label = "Project team" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-xs font-medium text-white">
      <BadgeCheck className="size-3" aria-hidden="true" />
      {label}
    </span>
  );
}

export function ReportedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-warn/25 px-1.5 py-0.5 text-xs font-medium text-warn-foreground">
      <Flag className="size-3" aria-hidden="true" />
      Reported
    </span>
  );
}
