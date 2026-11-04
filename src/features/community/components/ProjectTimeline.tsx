import { Check } from "lucide-react";
import { todayMY } from "@/lib/format";

type Milestone = {
  id: string;
  label: string; // shown to the public
  title: string;
  end: string; // "YYYY-MM-DD", last day of the milestone period
};

const MILESTONES: Milestone[] = [
  { id: "m1", label: "October 2024", title: "Railway Scheme approval (PSR-A to Komtar)", end: "2024-10-31" },
  { id: "m2", label: "January 2025", title: "Construction begins on the PSR-A to Komtar section", end: "2025-01-31" },
  { id: "m3", label: "February to May 2026", title: "Public inspection for the Macallum to Penang Sentral section and Sungai Dua Depot", end: "2026-05-31" },
  { id: "m4", label: "July 2026", title: "Main Contractor appointed for Segment 2 (Macallum to Penang Sentral)", end: "2026-07-31" },
  { id: "m5", label: "January 2027", title: "Construction begins on the Macallum to Penang Sentral section", end: "2027-01-31" },
  { id: "m6", label: "December 2031", title: "Construction completed and operations begin", end: "2031-12-31" },
];

export default function ProjectTimeline() {
  const today = todayMY();
  const nextIndex = MILESTONES.findIndex((m) => m.end >= today);

  return (
   <section
    aria-labelledby="timeline-heading"
    className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6"
>
    <h2 id="timeline-heading" className="mb-5 text-xl font-bold text-primary md:text-2xl">
        Follow the construction journey of the Mutiara Line LRT
      </h2>

      <ol className="flex flex-col">
        {MILESTONES.map((m, i) => {
          const done = m.end < today;
          const next = i === nextIndex;
          const last = i === MILESTONES.length - 1;

          return (
            <li key={m.id} aria-current={next ? "step" : undefined} className="relative flex gap-3 pb-6 last:pb-0">
              {!last && (
                <span
                  aria-hidden="true"
                  className={`absolute left-3.5 top-7 -ml-px h-[calc(100%-1.75rem)] w-0.5 ${done ? "bg-secondary" : "bg-border"}`}
                />
              )}
              <span
                aria-hidden="true"
                className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold ${
                  done
                    ? "border-secondary bg-secondary text-white"
                    : next
                      ? "border-secondary bg-card text-secondary ring-4 ring-secondary/15"
                      : "border-input bg-card text-muted-foreground"
                }`}
              >
                {done ? <Check className="size-4" /> : i + 1}
              </span>

              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-secondary">
                  {m.label}
                  {next && (
                    <span className="rounded bg-accent px-1.5 py-0.5 text-[11px] font-medium text-accent-foreground">
                      Next milestone
                    </span>
                  )}
                </p>
                <p className={`mt-0.5 text-sm leading-snug ${done || next ? "text-foreground" : "text-muted-foreground"}`}>
                  {m.title}
                  <span className="sr-only">{done ? " (completed)" : next ? " (next milestone)" : " (planned)"}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}