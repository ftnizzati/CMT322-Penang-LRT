"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { resetState } from "@/lib/store";
import { useAppState } from "@/lib/useAppState";

/** Tabs for the staff console. */
export default function ConsoleNav() {
  const pathname = usePathname();
  const state = useAppState();

  const open = state?.feedback.filter((f) => f.status !== "Resolved").length ?? 0;
  const reports =
    state?.forum.reduce((n, p) => n + (p.reported && !p.hidden ? 1 : 0) + p.replies.filter((r) => r.reported && !r.hidden).length, 0) ?? 0;

  const tabs = [
    { href: "/admin/complaints", label: "Complaints", count: open },
    { href: "/admin/forum", label: "Forum moderation", count: reports },
  ];

  return (
    <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border">
    <nav aria-label="Staff console" className="flex gap-1">
      {tabs.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm ${
              active ? "border-secondary font-semibold text-secondary" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {tab.count > 0 && <span className="rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground">{tab.count}</span>}
          </Link>
        );
      })}
    </nav>
    <button
      type="button"
      onClick={() => {
        if (window.confirm("Reset all complaints and forum posts to the starting sample data?")) resetState();
      }}
      className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground hover:underline"
    >
      <RotateCcw className="size-3" aria-hidden="true" />
      Reset demo data
    </button>
    </div>
  );
}
