import { ChevronDown, Flag } from "lucide-react";
import { formatDateTime } from "@/lib/datetime";
import type { ForumReport } from "@/types";
import { REPORT_REASONS } from "../constants";

/** Reports grouped by reason, so many reports stay short. Each one is listed under "View details". */
export default function ReportSummary({ reports }: { reports: ForumReport[] }) {
  if (reports.length === 0) return null;

  const newestFirst = [...reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const byReason = REPORT_REASONS.map((r) => ({ ...r, count: reports.filter((x) => x.reason === r.value).length }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);
  const label = (value: string) => REPORT_REASONS.find((r) => r.value === value)?.label ?? value;

  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
      <p className="flex flex-wrap items-center gap-1.5">
        <Flag className="size-3.5" aria-hidden="true" />
        <span className="font-semibold text-foreground">{reports.length} {reports.length === 1 ? "report" : "reports"}</span>
        <span>· latest {formatDateTime(newestFirst[0].createdAt)}</span>
      </p>
      <ul aria-label="Reports by reason" className="flex flex-wrap gap-1.5">
        {byReason.map((r) => (
          <li key={r.value} className="rounded bg-warn/25 px-2 py-0.5 font-medium text-warn-foreground">
            {r.label} × {r.count}
          </li>
        ))}
      </ul>
      <details className="group">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1 rounded font-medium text-secondary hover:underline [&::-webkit-details-marker]:hidden">
          View details
          <ChevronDown className="size-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <ul className="mt-2 flex max-h-64 flex-col divide-y divide-border overflow-y-auto border-t border-border">
          {newestFirst.map((r, n) => (
            <li key={n} className="flex flex-col gap-0.5 py-2">
              <span><span className="font-medium text-foreground">{label(r.reason)}</span> · {formatDateTime(r.createdAt)}</span>
              {r.details ? <q className="break-words text-foreground">{r.details}</q> : <span className="italic">No comment</span>}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
