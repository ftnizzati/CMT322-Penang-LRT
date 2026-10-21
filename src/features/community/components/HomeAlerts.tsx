"use client";

import Link from "next/link";
import { Clock, Route, TriangleAlert, X } from "lucide-react";
import type { UrgentNotice } from "@/types";
import { useState } from "react";

export default function HomeAlerts({
  area,
  notices,
}: {
  area: string;
  notices: UrgentNotice[];
}) {
  const [isDismissed, setIsDismissed] = useState(false);
  const scope = area === "all" ? "all areas" : area;

  // If the user dismisses the alert banner, hide it
  if (isDismissed) return null;

  return (
    <section
      aria-labelledby="urgent-heading"
      className="rounded-xl border-2 border-warn bg-warn/10 px-5 py-4"
    >
      <div className="flex items-start justify-between gap-3">
        <h2
          id="urgent-heading"
          className="flex items-center gap-2 text-xl font-bold text-warn-foreground"
        >
          <TriangleAlert className="size-5" aria-hidden="true" />
          Urgent notices
        </h2>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          aria-label="Dismiss urgent notices"
          title="Dismiss urgent notices"
          className="rounded-md p-1 text-warn-foreground transition-colors hover:bg-warn/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warn"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      {notices.length === 0 ? (
        <p className="mt-2 text-base text-foreground">
          No urgent notices for {scope}.
        </p>
      ) : (
        <ul className="mt-3 flex flex-col divide-y divide-warn/30">
          {notices.map((n) => (
            <li
              key={n.id}
              className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0"
            >
              <p className="text-base font-bold text-foreground">{n.title}</p>

              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <Clock className="size-4" aria-hidden="true" />
                {n.when}
              </p>

              {n.alternative && (
                <p className="inline-flex items-start gap-1.5 text-sm font-normal text-muted-foreground">
                  <Route className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {n.alternative}
                </p>
              )}

              <Link
                href={`/announcements?q=${encodeURIComponent(n.title)}`}
                className="w-fit text-sm font-medium text-link hover:text-link-hover hover:underline"
              >
                View details
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}