"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import FilterChips from "@/components/shared/FilterChips";
import { inputClass } from "@/components/shared/FormField";
import Skeleton from "@/components/shared/Skeleton";
import { useSession } from "@/lib/useAppState";
import type { FeedbackStatus } from "@/types";
import { STATUS_FLOW } from "../constants";
import ComplaintCard, { lastActivity } from "./ComplaintCard";
import TrackLookup from "./TrackLookup";
import { useRouter } from "next/navigation";

type Filter = "all" | FeedbackStatus;

export default function MyComplaints() {
  const { ready, state, user, isStaff } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && isStaff) router.replace("/admin/complaints");
  }, [ready, isStaff, router]);

  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const mine = useMemo(
    () => (state && user ? state.feedback.filter((f) => f.userId === user.id).sort((a, b) => lastActivity(b).localeCompare(lastActivity(a))) : []),
    [state, user],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine.filter((f) => (filter === "all" || f.status === filter) && (!q || [f.ref, f.title, f.location, f.category].some((t) => t.toLowerCase().includes(q))));
  }, [mine, filter, query]);

  const newResponses = mine.filter((f) => f.unreadByUser).length;

  if (ready && isStaff) {
    return <p role="status" className="text-sm text-muted-foreground">Opening the staff console…</p>;
  }
  
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Complaints"
        title="My complaints"
        description="Follow every complaint you have submitted, read official responses and see what has been done."
        actions={
          <Link href="/complaints" className="btn btn-primary">
            <Plus className="size-4" aria-hidden="true" />
            Submit a complaint
          </Link>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section aria-label="Your complaints" className="flex flex-col gap-4">
          {!ready || !user ? (
            <>
              <Skeleton className="h-10" />
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
            </>
          ) : isStaff ? (
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-lg font-semibold text-navy">You are signed in as the project team</h2>
              <p className="text-sm text-muted-foreground">Complaints are managed from the staff console, where you can reply officially and change their status.</p>
              <Link href="/admin/complaints" className="btn btn-primary self-start">
                Open staff console
              </Link>
            </div>
          ) : (
            <>
              {newResponses > 0 && (
                <p role="status" className="rounded-lg border border-secondary/30 bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground">
                  You have {newResponses} new response{newResponses === 1 ? "" : "s"} from the project team.
                </p>
              )}

              <div className="flex flex-col gap-3">
                <FilterChips<Filter>
                  label="Filter by status"
                  value={filter}
                  onChange={setFilter}
                  options={[
                    { value: "all", label: "All", count: mine.length },
                    ...STATUS_FLOW.map((s) => ({ value: s, label: s, count: mine.filter((f) => f.status === s).length })),
                  ]}
                />
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label="Search your complaints"
                    placeholder="Search by title, location or reference"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </div>

              {mine.length === 0 ? (
                <Empty title="You have not submitted a complaint yet" body="When you do, it will appear here with its reference number and progress.">
                  <Link href="/complaints" className="btn btn-primary">
                    Submit a complaint
                  </Link>
                </Empty>
              ) : visible.length === 0 ? (
                <Empty title="No complaints match" body="Try another status or clear the search." />
              ) : (
                <ul className="flex flex-col gap-4">
                  {visible.map((item) => (
                    <li key={item.ref}>
                      <ComplaintCard item={item} href={`/my-complaints/${item.ref}`} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>

        <aside className="flex flex-col gap-4">
          <TrackLookup />
        </aside>
      </div>
    </div>
  );
}

function Empty({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-input bg-card p-6">
      <p className="font-semibold text-foreground">{title}</p>
      <p className="text-sm text-muted-foreground">{body}</p>
      {children}
    </div>
  );
}
