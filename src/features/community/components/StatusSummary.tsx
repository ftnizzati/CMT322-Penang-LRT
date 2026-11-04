"use client";

import { useRef, useState } from "react";
import { Ban, CalendarClock, ChevronRight, Route, TriangleAlert, X } from "lucide-react";
import { formatRange } from "@/lib/format";
import type { AccessType, Closure, Status } from "@/types";

const TYPE_LABEL: Record<AccessType, string> = {
  road: "Road closure",
  pedestrian: "Pedestrian detour",
  business: "Business access",
};

const TYPE_STYLE: Record<AccessType, string> = {
  road: "bg-danger-soft text-danger",
  pedestrian: "bg-accent text-accent-foreground",
  business: "bg-warning-soft text-warn-foreground",
};

const TYPE_ORDER: Record<AccessType, number> = {
  road: 0,
  pedestrian: 1,
  business: 2,
};

const POPUP: Record<Status, { title: string; empty: string }> = {
  ongoing: { title: "Active closures & access changes", empty: "No active closures." },
  upcoming: { title: "Starting soon", empty: "Nothing is starting soon." },
};

export default function StatusSummary({
  closures,
  urgentCount,
  scope,
}: {
  closures: Closure[];
  urgentCount: number;
  scope: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Status | null>(null);

  const active = closures.filter((c) => c.status === "ongoing");
  const upcoming = closures.filter((c) => c.status === "upcoming");

  function show(status: Status) {
    setOpen(status);
    dialog.current?.showModal();
  }

  const stats: {
    label: string;
    value: number;
    icon: typeof Ban;
    style: string;
    status?: Status; // only cards with a status open the pop-up
  }[] = [
    { label: "Urgent notices", value: urgentCount, icon: TriangleAlert, style: "bg-warn/15 text-warn-foreground" },
    { label: "Active closures & access changes", value: active.length, icon: Ban, style: "bg-danger-soft text-danger", status: "ongoing" },
    { label: "Starting soon", value: upcoming.length, icon: CalendarClock, style: "bg-accent text-accent-foreground", status: "upcoming" },
  ];

  const list = open
    ? [...(open === "ongoing" ? active : upcoming)].sort(
        (a, b) =>
          TYPE_ORDER[a.type] - TYPE_ORDER[b.type] ||
          (open === "ongoing"
            ? a.endDate.localeCompare(b.endDate)
            : a.startDate.localeCompare(b.startDate)),
      )
    : [];

  const cardClass = "flex w-full items-center gap-3 rounded-xl border border-border bg-card p-4 text-left shadow-xs";

  return (
    <section aria-label={`Status summary for ${scope}`}>
      <ul className="grid gap-3 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, style, status }) => {
          const body = (
            <>
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${style}`}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-2xl font-bold leading-none text-foreground">{value}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{label}</span>
              </span>
            </>
          );

          return (
            <li key={label}>
              {status && value > 0 ? (
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => show(status)}
                  className={`${cardClass} transition-colors hover:border-secondary hover:bg-accent/40`}
                >
                  {body}
                </button>
              ) : (
                <div className={cardClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        aria-labelledby="closure-dialog-title"
        className="m-auto w-[min(92vw,36rem)] rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/60"
      >
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-3 border-b border-border p-5">
            <div>
              <h2 id="closure-dialog-title" className="text-lg font-bold text-primary">
                {open ? POPUP[open].title : ""}
              </h2>
              <p className="text-sm text-muted-foreground">
                {list.length} {list.length === 1 ? "item" : "items"} in {scope}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Close"
              className="btn btn-outline h-8 px-2"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="overflow-y-auto p-5">
            {list.length === 0 ? (
              <p className="text-sm text-muted-foreground">{open ? POPUP[open].empty : ""}</p>
            ) : (
              <ul className="flex flex-col divide-y divide-border">
                {list.map((c) => (
                  <li key={c.id} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded px-2 py-0.5 text-xs font-medium ${TYPE_STYLE[c.type]}`}>
                        {TYPE_LABEL[c.type]}
                      </span>
                      {c.urgent && (
                        <span className="rounded bg-warn/25 px-2 py-0.5 text-xs font-medium text-warn-foreground">
                          Urgent
                        </span>
                      )}
                    </div>
                    <p className="text-base font-semibold text-foreground">{c.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {c.area} · {formatRange(c.startDate, c.endDate)}
                    </p>
                    {c.alternative && (
                      <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
                        <Route className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {c.alternative}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </dialog>
    </section>
  );
}