"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CircleDot, Download, Inbox, Search, Wrench } from "lucide-react";
import { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { useSession } from "@/lib/useAppState";
import type { FeedbackCategory, FeedbackStatus } from "@/types";
import { COMPLAINT_CATEGORIES, STATUS_DESCRIPTION, STATUS_FLOW } from "../constants";
import ComplaintCard, { lastActivity } from "./ComplaintCard";

const STATUS_CARDS = {
  Received: { icon: Inbox, iconWrap: "bg-primary/10 text-primary", accent: "bg-primary" },
  "Under Review": { icon: CircleDot, iconWrap: "bg-status-ongoing-bg text-status-ongoing-fg", accent: "bg-status-ongoing-fg" },
  "In Progress": { icon: Wrench, iconWrap: "bg-status-upcoming-bg text-status-upcoming-fg", accent: "bg-status-upcoming-fg" },
  Resolved: { icon: CheckCircle2, iconWrap: "bg-status-completed-bg text-status-completed-fg", accent: "bg-status-completed-fg" },
} satisfies Record<FeedbackStatus, { icon: typeof Inbox; iconWrap: string; accent: string }>;

export default function StaffComplaintList() {
  const { ready, state, user } = useSession();
  const [status, setStatus] = useState<"all" | FeedbackStatus>("all");
  const [category, setCategory] = useState<"all" | FeedbackCategory>("all");
  const [owner, setOwner] = useState<"all" | "mine" | "unassigned">("all");
  const [query, setQuery] = useState("");

  const all = useMemo(() => [...(state?.feedback ?? [])].sort((a, b) => lastActivity(b).localeCompare(lastActivity(a))), [state]);
  const nameOf = (id?: string) => state?.users.find((u) => u.id === id)?.name;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (f) =>
        (status === "all" || f.status === status) &&
        (category === "all" || f.category === category) &&
        (owner === "all" || (owner === "mine" ? f.assignedTo === user?.id : !f.assignedTo)) &&
        (!q || [f.ref, f.title, f.location, f.userName].some((t) => t.toLowerCase().includes(q))),
    );
  }, [all, status, category, owner, query, user]);

  if (!ready) return <Skeleton className="h-96" />;

  const unassigned = all.filter((f) => !f.assignedTo && f.status !== "Resolved").length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">Complaint management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review complaints from the public, send official responses and update their status.
          {unassigned > 0 && <span className="font-medium text-warn-foreground"> {unassigned} open complaint{unassigned === 1 ? " is" : "s are"} not assigned yet.</span>}
        </p>
        </div>
        <a href="/api/complaints/export" download className="btn btn-outline h-10 shrink-0">
          <Download className="size-4" aria-hidden="true" />
          Export CSV
        </a>
      </div>

      <section aria-labelledby="complaint-overview-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="complaint-overview-heading" className="text-sm font-semibold text-foreground">Complaint overview</h2>
          {status !== "all" && (
            <button type="button" onClick={() => setStatus("all")} className="text-xs font-semibold text-secondary hover:underline">
              Clear status filter
            </button>
          )}
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {STATUS_FLOW.map((s) => {
            const active = status === s;
            const count = all.filter((f) => f.status === s).length;
            const { icon: Icon, iconWrap, accent } = STATUS_CARDS[s];
            return (
              <li key={s} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatus(active ? "all" : s)}
                  className={`group relative w-full overflow-hidden rounded-xl border bg-card p-3 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md ${
                    active ? "border-primary ring-2 ring-primary/15" : "border-border"
                  }`}
                >
                  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${accent} transition-opacity ${active ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`} />
                  <div className="flex items-center gap-2.5">
                    <div className={`grid size-9 shrink-0 place-items-center rounded-lg ${iconWrap}`}>
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <span className="text-xl font-bold leading-none text-foreground">{count}</span>
                    <div className="min-w-0 flex-1 text-right">
                      <p className="text-xs font-semibold leading-tight text-foreground">{s}</p>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-tight text-muted-foreground">
                        {STATUS_DESCRIPTION[s]}
                      </p>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search complaints"
            placeholder="Search reference, title, location or name"
            className={`${inputClass} pl-9`}
          />
        </div>
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className={inputClass}>
          <option value="all">All statuses</option>
          {STATUS_FLOW.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select aria-label="Filter by type" value={category} onChange={(e) => setCategory(e.target.value as typeof category)} className={inputClass}>
          <option value="all">All types</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c.value}>{c.value}</option>
          ))}
        </select>
        <select aria-label="Filter by handler" value={owner} onChange={(e) => setOwner(e.target.value as typeof owner)} className={inputClass}>
          <option value="all">Everyone</option>
          <option value="mine">Assigned to me</option>
          <option value="unassigned">Not assigned</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-input bg-card p-6 text-sm text-muted-foreground">No complaints match these filters.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {rows.map((f) => (
            <li key={f.ref} className="min-w-0">
              <ComplaintCard
                item={f}
                href={`/admin/complaints/${f.ref}`}
                showOwner
                ownerName={nameOf(f.assignedTo)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
