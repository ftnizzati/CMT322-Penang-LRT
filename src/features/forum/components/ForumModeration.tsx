"use client";

import { useState } from "react";
import Link from "next/link";
import Skeleton from "@/components/shared/Skeleton";
import { formatDateTime } from "@/lib/datetime";
import type { ForumReport } from "@/types";
import { dismissReports, setHidden, type Result } from "../actions";
import { useForum } from "../useForum";
import ReportSummary from "./ReportSummary";

type Item = { key: string; postId: string; replyId?: string; title: string; author: string; body: string; at: string; hidden: boolean; reported: boolean; reports: ForumReport[] };

function List({ list, empty, children }: { list: Item[]; empty: string; children: (i: Item) => React.ReactNode }) {
  if (list.length === 0) {
    return <p className="rounded-xl border border-dashed border-input bg-card p-5 text-sm text-muted-foreground">{empty}</p>;
  }
  return (
    <ul className="flex flex-col gap-3">
      {list.map((i) => (
        <li key={i.key} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 shadow-xs">
          <Link href={`/forum/${i.postId}`} className="font-semibold text-foreground hover:text-secondary hover:underline">{i.title}</Link>
          <p className="text-xs text-muted-foreground">{i.author} · {formatDateTime(i.at)}</p>
          <p className="line-clamp-3 text-sm">{i.body}</p>
          <ReportSummary reports={i.reports} />
          <div className="flex flex-wrap gap-3 pt-1">{children(i)}</div>
        </li>
      ))}
    </ul>
  );
}

export default function ForumModeration() {
  const { ready, posts } = useForum();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!ready) return <Skeleton className="h-64" />;

  const items: Item[] = posts.flatMap((p) => [
    { key: p.id, postId: p.id, title: p.title, author: p.authorName, body: p.body, at: p.createdAt, hidden: p.hidden, reported: p.reported, reports: p.reports ?? [] },
    ...p.replies.map((r) => ({ key: `${p.id}-${r.id}`, postId: p.id, replyId: r.id, title: `Reply in “${p.title}”`, author: r.authorName, body: r.body, at: r.createdAt, hidden: r.hidden, reported: r.reported, reports: r.reports ?? [] })),
  ]);
  // Most reported first.
  const reported = items.filter((i) => i.reported && !i.hidden).sort((a, b) => b.reports.length - a.reports.length);
  const hidden = items.filter((i) => i.hidden);

  async function run(change: () => Promise<Result>) {
    setBusy(true);
    const r = await change();
    setBusy(false);
    setError(r.ok ? "" : r.error);
  }
  const hide = (i: Item, h: boolean) => run(() => setHidden(i.postId, i.replyId ?? null, h));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Forum moderation</h1>
        <p className="mt-1 text-sm text-muted-foreground">Review posts reported by the community. Hiding removes content from public view.</p>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-navy">Reported ({reported.length})</h2>
        <List list={reported} empty="Nothing is waiting for review.">
          {(i) => (
            <>
              <button type="button" disabled={busy} onClick={() => hide(i, true)} className="btn btn-primary h-8">Hide</button>
              <button type="button" disabled={busy} onClick={() => run(() => dismissReports(i.postId, i.replyId ?? null))} className="btn btn-outline h-8">{i.reports.length === 1 ? "Dismiss report" : "Dismiss reports"}</button>
            </>
          )}
        </List>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-navy">Hidden ({hidden.length})</h2>
        <List list={hidden} empty="No hidden content.">
          {(i) => <button type="button" disabled={busy} onClick={() => hide(i, false)} className="btn btn-outline h-8">Unhide</button>}
        </List>
      </section>
    </div>
  );
}
