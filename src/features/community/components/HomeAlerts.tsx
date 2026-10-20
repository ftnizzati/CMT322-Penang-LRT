"use client";

import { useState } from "react";
import Link from "next/link";
import { Closure } from "@/types";

export default function HomeAlerts({ closures }: { closures: Closure[] }) {
  const areas = Array.from(new Set(closures.map((c) => c.area)));
  const [area, setArea] = useState("all");

  const filtered = area === "all" ? closures : closures.filter((c) => c.area === area);
  const count = (t: string) => filtered.filter((c) => c.type === t).length;
  const roadCount = count("road");

  return (
    <section className="mt-6 space-y-4">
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
        <p className="font-medium text-gray-900">
          Today: {roadCount} road closure{roadCount === 1 ? "" : "s"}
          {area === "all" ? "" : ` in ${area}`}
        </p>
        <Link href="/map" className="text-sm font-medium text-navy">View details</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Tile label="Road closures" value={count("road")} className="bg-danger/10 text-danger" />
        <Tile label="Pedestrian access" value={count("pedestrian")} className="bg-teal/10 text-teal" />
        <Tile label="Business access" value={count("business")} className="bg-warn/10 text-amber-800" />
      </div>
    </section>
  );
}

function Tile({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className={`rounded-xl p-4 ${className}`}>
      <p className="font-semibold">{label}</p>
      <p className="text-sm">{value} active</p>
    </div>
  );
}