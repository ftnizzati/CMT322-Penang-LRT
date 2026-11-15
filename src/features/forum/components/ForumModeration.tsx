"use client";

import Link from "next/link";
import Skeleton from "@/components/shared/Skeleton";
import { formatDateTime } from "@/lib/datetime";
import { useSession } from "@/lib/useAppState";
import type { ForumReport } from "@/types";
import { dismissReport, setPostHidden, setReplyHidden } from "../actions";
import { REPORT_REASONS } from "../constants";

type Item = { key: string; postId: string; replyId?: string; title: string; author: string; body: string; at: string; hidden: boolean; reported: boolean; reports: ForumReport[] };

const reasonLabel = (v: string) => REPORT_REASONS.find((r) => r.value === v)?.label ?? v;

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
          {i.reports.length > 0 && (
            <ul aria-label="Report reasons" className="flex flex-col gap-1 rounded-lg bg-muted/60 p-3 text-xs text-muted-foreground">
              {i.reports.map((r, n) => (
                <li key={n}>
                  <span className="font-medium text-foreground">{reasonLabel(r.reason)}</span>
                  {r.details && <> · {r.details}</>} · {formatDateTime(r.createdAt)}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-3 pt-1">{children(i)}</div>
        </li>
      ))}
    </ul>
  );
}

export default function ForumModeration() {
  const { ready, state, user } = useSession();
  if (!ready || !state) return <Skeleton className="h-64" />;

  const items: Item[] = state.forum.flatMap((p) => [
    { key: p.id, postId: p.id, title: p.title, author: p.authorName, body: p.body, at: p.createdAt, hidden: p.hidden, reported: p.reported, reports: p.reports ?? [] },
    ...p.replies.map((r) => ({ key: `${p.id}-${r.id}`, postId: p.id, replyId: r.id, title: `Reply in “${p.title}”`, author: r.authorName, body: r.body, at: r.createdAt, hidden: r.hidden, reported: r.reported, reports: r.reports ?? [] })),
  ]);
  const reported = items.filter((i) => i.reported && !i.hidden);
  const hidden = items.filter((i) => i.hidden);

  const hide = (i: Item, h: boolean) => (i.replyId ? setReplyHidden(i.postId, i.replyId, h, user) : setPostHidden(i.postId, h, user));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">Forum moderation</h1>
        <p className="mt-1 text-sm text-muted-foreground">Review posts reported by the community. Hiding removes content from public view.</p>
      </div>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-navy">Reported ({reported.length})</h2>
        <List list={reported} empty="Nothing is waiting for review.">
          {(i) => (
            <>
              <button type="button" onClick={() => hide(i, true)} className="btn btn-primary h-8">Hide</button>
              <button type="button" onClick={() => dismissReport(i.postId, user, i.replyId)} className="btn btn-outline h-8">Dismiss report</button>
            </>
          )}
        </List>
      </section>
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold text-navy">Hidden ({hidden.length})</h2>
        <List list={hidden} empty="No hidden content.">
          {(i) => <button type="button" onClick={() => hide(i, false)} className="btn btn-outline h-8">Unhide</button>}
        </List>
      </section>
    </div>
  );
}
