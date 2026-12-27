"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { timeAgo } from "@/lib/datetime";
import { formatDate } from "@/lib/format";
import { useSession } from "@/lib/useAppState";
import type { FeedbackCategory, FeedbackStatus } from "@/types";
import { COMPLAINT_CATEGORIES, STATUS_FLOW } from "../constants";
import { CategoryBadge, StatusBadge } from "./badges";
import ComplaintCard, { lastActivity } from "./ComplaintCard";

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
      <div>
        <h1 className="text-2xl font-bold text-foreground md:text-3xl">Complaint management</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review complaints from the public, send official responses and update their status.
          {unassigned > 0 && <span className="font-medium text-warn-foreground"> {unassigned} open complaint{unassigned === 1 ? " is" : "s are"} not assigned yet.</span>}
        </p>
      </div>

      <a href="/api/complaints/export" download className="btn btn-outline h-10 self-start">
        Export CSV
      </a>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {STATUS_FLOW.map((s) => {
          const active = status === s;
          return (
            <li key={s}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => setStatus(active ? "all" : s)}
                className={`flex w-full flex-col items-start gap-1 rounded-xl border bg-card p-4 text-left shadow-xs transition-colors hover:bg-muted/60 ${
                  active ? "border-secondary ring-2 ring-secondary/20" : "border-border"
                }`}
              >
                <span className="text-3xl font-bold text-foreground">{all.filter((f) => f.status === s).length}</span>
                <StatusBadge status={s} />
              </button>
            </li>
          );
        })}
      </ul>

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
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-card shadow-xs md:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Complaints from the public</caption>
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Reference</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Complaint</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Type</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Handled by</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((f) => (
                  <tr key={f.ref} className="align-top hover:bg-muted/40">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted-foreground">{f.ref}</td>
                    <td className="max-w-xs px-4 py-3">
                      <Link href={`/admin/complaints/${f.ref}`} className="font-semibold text-foreground hover:text-secondary hover:underline">
                        {f.title}
                      </Link>
                      <p className="truncate text-xs text-muted-foreground">
                        {f.userName} · {f.location}
                      </p>
                    </td>
                    <td className="px-4 py-3"><CategoryBadge category={f.category} /></td>
                    <td className="px-4 py-3"><StatusBadge status={f.status} /></td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {nameOf(f.assignedTo) ?? <span className="text-warn-foreground">Not assigned</span>}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(f.submittedAt)}
                      <span className="block">Updated {timeAgo(lastActivity(f))}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-4 md:hidden">
            {rows.map((f) => (
              <li key={f.ref}>
                <ComplaintCard item={f} href={`/admin/complaints/${f.ref}`} showOwner />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
