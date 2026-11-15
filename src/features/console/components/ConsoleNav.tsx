"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { resetState } from "@/lib/store";
import { useAppState, useSession } from "@/lib/useAppState";

/** Tabs for the staff console. */
export default function ConsoleNav() {
  const pathname = usePathname();
  const state = useAppState();
  const { user } = useSession();

  const open = state?.feedback.filter((f) => f.status !== "Resolved").length ?? 0;
  const reports =
    state?.forum.reduce((n, p) => n + (p.reported && !p.hidden ? 1 : 0) + p.replies.filter((r) => r.reported && !r.hidden).length, 0) ?? 0;

  const tabs = [
    { href: "/admin", label: "Dashboard", count: 0, permission:null},
    { href: "/admin/announcements", label: "Announcements", count: 0, permission:"announcements"},
    { href: "/admin/complaints", label: "Complaints", count: open, permission:"complaints"},
    { href: "/admin/forum", label: "Forum moderation", count: reports, permission:"forum"},
    { href: "/admin/schedules", label: "Schedules", count: 0, permission:"schedules"},
    { href: "/admin/closures", label: "Road Closures", count: 0, permission:"closures"},
    { href: "/admin/feedback", label: "Feedback", count: 0, permission:"feedback"}, 

...(user?.role === "admin"
  ? [
      {
        href: "/admin/users",
        label: "Users",
        count: 0,
        permission:"users",
      },
    ]
  : []),
];

const visibleTabs = tabs.filter((tab)=>{

  if(!tab.permission){
    return true;
  }


  if(user?.role === "admin"){
    return true;
  }


  return user?.permissions?.includes(
    tab.permission as any
  );

});

  return (
    <div className="flex flex-wrap items-end justify-between gap-2 border-b border-border">
    <nav aria-label="Staff console" className="flex gap-1">
      {visibleTabs.map((tab) => {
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
