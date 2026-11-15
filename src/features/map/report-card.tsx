'use client'

import { Button } from '@/components/ui/button'
import {
  castVote,
  reportStatus,
  reviewReport,
  tally,
  VERIFY_THRESHOLD,
  type Impact,
  type Report,
  type ReportStatus,
} from '@/lib/reports'
import { withNext } from '@/features/auth/safeNext'
import { LOGIN_HREF, useSession } from '@/lib/session'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { ZONE_META } from '@/lib/zone-meta'
import { MapPin, ShieldCheck, ThumbsDown, ThumbsUp, Users } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

export const STATUS_UI: Record<ReportStatus, { label: string; cls: string }> = {
  pending: { label: 'Pending votes', cls: 'bg-muted text-muted-foreground' },
  verified: { label: 'Verified by community', cls: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300' },
  disputed: { label: 'Disputed', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  approved: { label: 'Approved by admin', cls: 'bg-primary text-primary-foreground' },
  rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' },
}

export const IMPACT_LABEL: Record<Impact, string> = {
  full: 'Fully closed',
  partial: 'Partly open',
  unknown: 'Extent unknown',
}

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function ReportCard({
  report,
  compact = false,
  onShow,
}: {
  report: Report
  compact?: boolean
  onShow?: () => void
}) {
  const session = useSession()
  const pathname = usePathname()
  const meta = ZONE_META[report.type]
  const status = reportStatus(report)
  const ui = STATUS_UI[status]
  const { confirm, dispute } = tally(report)
  const myVote = report.votes[session.id]
  const isAuthor = report.authorId === session.id
  const review = report.adminReview

  const [remark, setRemark] = useState(review?.remark ?? '')
  const [err, setErr] = useState('')

  function decide(decision: 'approved' | 'rejected') {
    if (decision === 'rejected' && remark.trim().length < 5) {
      setErr('Add a short reason so the reporter understands.')
      return
    }
    setErr('')
    reviewReport(session, report.id, { decision, remark: remark.trim() })
  }

  return (
    <div className="flex flex-col gap-2.5 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="size-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: meta.color }} aria-hidden="true" />
          <span className="text-sm font-semibold text-foreground">{report.roadName}</span>
        </div>
        <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', ui.cls)}>{ui.label}</span>
      </div>

      <p className="text-muted-foreground">
        {meta.label} · {IMPACT_LABEL[report.impact]} · Seen {fmt(report.observedOn)}
        {report.expectedEnd && ` · Expected to end ${fmt(report.expectedEnd)}`}
      </p>

      {/* User remark */}
      <div className="rounded-md border border-dashed border-border px-3 py-2">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Users className="size-3.5" aria-hidden="true" />
          Community report · {report.authorName}
        </p>
        <p className="leading-relaxed text-foreground">{report.description}</p>
      </div>

      {report.alternativeRoute && (
        <p className="text-foreground">
          <b>Suggested alternative:</b> {report.alternativeRoute}
        </p>
      )}

      {report.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={report.photo}
          alt={`Photo of ${report.roadName}`}
          className={cn('w-full rounded-md border border-border object-cover', compact ? 'max-h-28' : 'max-h-48')}
        />
      )}

      {/* Admin remark */}
      {review && (
        <div className="rounded-md border border-primary/40 bg-primary/5 px-3 py-2">
          <p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-primary">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Official remark · {review.by} · {fmt(review.at)}
          </p>
          <p className="leading-relaxed text-foreground">{review.remark || 'Approved without a remark.'}</p>
        </div>
      )}

      {/* Voting */}
      <div className="flex flex-col gap-2 border-t border-border pt-2">
        <div className="flex flex-col gap-1">
            <p className="text-muted-foreground">
                {confirm} of {VERIFY_THRESHOLD} confirmations · {dispute} say not true
            </p>
            {status === 'pending' && (
                <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Confirmations needed to verify"
                aria-valuemin={0}
                aria-valuemax={VERIFY_THRESHOLD}
                aria-valuenow={Math.min(confirm, VERIFY_THRESHOLD)}
                >
                <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${Math.min(100, (confirm / VERIFY_THRESHOLD) * 100)}%` }}
                />
                </div>
            )}
        </div>

        {session.role === 'guest' ? (
          <p className="text-muted-foreground">
            <Link href={withNext(LOGIN_HREF, pathname)} className="font-medium text-primary hover:underline">
                Log in
            </Link>
            to vote on this report.
          </p>
        ) : session.role === 'admin' ? (
          <p className="text-muted-foreground">Admins review reports instead of voting.</p>
        ) : isAuthor ? (
          <p className="text-muted-foreground">You can't vote on your own report.</p>
        ) : review ? (
          <p className="text-muted-foreground">Voting is closed after admin review.</p>
        ) : (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={myVote === 'confirm' ? 'default' : 'outline'}
              aria-pressed={myVote === 'confirm'}
              onClick={() => castVote(session, report.id, 'confirm')}
            >
              <ThumbsUp />
              Still true
            </Button>
            <Button
              size="sm"
              variant={myVote === 'dispute' ? 'default' : 'outline'}
              aria-pressed={myVote === 'dispute'}
              onClick={() => castVote(session, report.id, 'dispute')}
            >
              <ThumbsDown />
              Not true
            </Button>
          </div>
        )}
      </div>

      {/* Admin controls */}
      {session.role === 'admin' && !compact && (
        <div className="flex flex-col gap-2 rounded-md bg-muted/50 p-3">
          <label htmlFor={`remark-${report.id}`} className="font-medium text-foreground">
            Admin remark
          </label>
          <textarea
            id={`remark-${report.id}`}
            rows={2}
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            placeholder="Visible to everyone as an official remark"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs"
          />
          {err && (
            <p className="text-destructive" role="alert">
              {err}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => decide('approved')}>
              Approve
            </Button>
            <Button size="sm" variant="outline" onClick={() => decide('rejected')}>
              Reject
            </Button>
            {review && (
              <Button size="sm" variant="ghost" onClick={() => reviewReport(session, report.id, null)}>
                Clear review
              </Button>
            )}
          </div>
        </div>
      )}

      {onShow && (
        <Button variant="ghost" size="sm" className="self-start" onClick={onShow}>
          <MapPin />
          Show on map
        </Button>
      )}
    </div>
  )
}