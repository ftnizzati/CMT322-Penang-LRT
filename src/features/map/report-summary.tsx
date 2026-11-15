'use client'

import { reportStatus, tally, VERIFY_THRESHOLD, type Report } from '@/lib/reports'
import { cn } from '@/lib/utils'
import { ZONE_META } from '@/lib/zone-meta'
import { ShieldCheck, Users } from 'lucide-react'
import { IMPACT_LABEL, STATUS_UI } from './report-card'

// Compact, read-only summary for the map tooltip / popup.
// Full text, photo and voting live in the Community card below the map.
export function ReportSummary({ report, onOpen }: { report: Report; onOpen?: () => void }) {
  const meta = ZONE_META[report.type]
  const status = reportStatus(report)
  const ui = STATUS_UI[status]
  const { confirm } = tally(report)
  const review = report.adminReview

  return (
    <div className="flex flex-col gap-1.5 font-sans text-xs">
      <div className="flex items-start justify-between gap-2">
        <strong className="line-clamp-2 text-sm leading-snug text-foreground">{report.roadName}</strong>
        <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', ui.cls)}>{ui.label}</span>
      </div>

      <p className="text-muted-foreground">
        {meta.label} · {IMPACT_LABEL[report.impact]}
      </p>

      <div className="rounded-md border border-dashed border-border px-2 py-1.5">
        <p className="mb-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
          <Users className="size-3" aria-hidden="true" />
          Community report
        </p>
        <p className="line-clamp-3 text-foreground">{report.description}</p>
      </div>

      {review && (
        <div className="rounded-md border border-primary/40 bg-primary/5 px-2 py-1.5">
          <p className="mb-0.5 flex items-center gap-1 text-[11px] font-medium text-primary">
            <ShieldCheck className="size-3" aria-hidden="true" />
            Official remark
          </p>
          <p className="line-clamp-2 text-foreground">{review.remark || 'Approved without a remark.'}</p>
        </div>
      )}

      {!review && (
        <p className="text-muted-foreground">
          {confirm} of {VERIFY_THRESHOLD} confirmations
        </p>
      )}

      {onOpen ? (
        <button type="button" onClick={onOpen} className="self-start font-medium text-primary hover:underline">
          Vote and full details ↓
        </button>
      ) : (
        <p className="text-[11px] italic text-muted-foreground">Click the marker to read more and vote</p>
      )}
    </div>
  )
}