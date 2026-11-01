import { Check } from "lucide-react";
import type { FeedbackStatus } from "@/types";
import { STATUS_DESCRIPTION, STATUS_FLOW } from "../constants";

/** Four-step progress: Received, Under Review, In Progress, Resolved. */
export default function StatusTracker({ status }: { status: FeedbackStatus }) {
  const current = STATUS_FLOW.indexOf(status);
  const resolved = status === "Resolved";

  return (
    <ol aria-label="Complaint progress" className="grid gap-4 sm:grid-cols-4 sm:gap-0">
      {STATUS_FLOW.map((step, index) => {
        const done = index < current || resolved;
        const active = index === current && !resolved;
        const lineDone = index < current || resolved;

        return (
          <li key={step} aria-current={active ? "step" : undefined} className="flex gap-3 sm:flex-col sm:gap-2">
            <div className="flex items-center sm:w-full">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                  done
                    ? resolved && index === current
                      ? "border-success bg-success text-white"
                      : "border-secondary bg-secondary text-white"
                    : active
                      ? "border-secondary bg-card text-secondary ring-4 ring-secondary/15"
                      : "border-input bg-card text-muted-foreground"
                }`}
              >
                {done ? <Check className="size-4" aria-hidden="true" /> : index + 1}
              </span>
              {index < STATUS_FLOW.length - 1 && (
                <span aria-hidden="true" className={`mx-2 hidden h-0.5 flex-1 rounded sm:block ${lineDone ? "bg-secondary" : "bg-border"}`} />
              )}
            </div>
            <div className="min-w-0 sm:pr-3">
              <p className={`text-sm font-semibold ${done || active ? "text-foreground" : "text-muted-foreground"}`}>
                {step}
                <span className="sr-only">{done ? " (completed)" : active ? " (current step)" : " (not reached yet)"}</span>
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">{STATUS_DESCRIPTION[step]}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
