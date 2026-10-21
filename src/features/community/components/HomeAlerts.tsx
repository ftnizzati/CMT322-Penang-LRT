"use client";

import { useState } from "react";
import Link from "next/link";
import { Closure } from "@/types";
import { TriangleAlert } from "lucide-react";

type UrgentAnnouncement = {
  id: string;
  title: string;
  location: string;
};

export default function HomeAlerts({
  closures,
  urgentAnnouncements,
}: {
  closures: Closure[];
  urgentAnnouncements: UrgentAnnouncement[];
}) {
  const areas = Array.from(new Set(closures.map((c) => c.area)));
  const [area, setArea] = useState("all");

  return (
    <section className="mt-6 space-y-4 mb-4">
      <div className="flex items-center gap-3">
        <label htmlFor="area" className="text-sm text-gray-600">Your area</label>
        <select
          id="area"
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className="rounded-md border bg-white px-3 py-2 text-sm"
        >
          <option value="all">All areas</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-warn bg-warn/10 px-4 py-3">
        <section aria-labelledby="urgent-heading" className="flex-1">
          <h2 id="urgent-heading" className="flex items-center gap-2 font-medium text-warn-foreground text-lg">
            <TriangleAlert className="size-4 " aria-hidden="true" />
            Urgent notices
          </h2>
          <ul className="mt-2 flex flex-col gap-1.5">
            {urgentAnnouncements.map((a) => (
              <li key={a.id} className="text-sm text-foreground">
                <Link href={`/announcements?q=${encodeURIComponent(a.title)}`} className="font-medium hover:underline">
                  {a.title}
                </Link>
                <span className="text-muted-foreground"> — {a.location}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
