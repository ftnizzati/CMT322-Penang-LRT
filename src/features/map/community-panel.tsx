'use client'

import LoginPrompt from '@/features/auth/components/LoginPrompt'
import { Button } from '@/components/ui/button'
import { canSee, useReports } from '@/lib/reports'
import { useSession } from '@/lib/session'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ReportCard } from './report-card'
import { ReportForm } from './report-form'

type Point = { lat: number; lng: number }

export function CommunityPanel({
  selectedId,
  onSelect,
  point,
  onPoint,
  picking,
  onPickStart,
  onPickCancel,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  point: Point | null
  onPoint: (p: Point | null) => void
  picking: boolean
  onPickStart: () => void
  onPickCancel: () => void
}) {
  const session = useSession()
  const all = useReports()
  const [formOpen, setFormOpen] = useState(false)

  const list = useMemo(
    () =>
      all
        .filter((r) => canSee(r, session.role, session.id))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [all, session.role, session.id],
  )

  function closeForm() {
    setFormOpen(false)
    onPickCancel()
    onPoint(null)
  }

  return (
    <section id="community-section" aria-labelledby="community-heading" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="community-heading" className="text-lg font-semibold text-foreground">
            Community reports
            <span className="ml-2 text-xs font-normal text-muted-foreground">{list.length}</span>
          </h2>
          <p className="text-xs text-muted-foreground">
            Reported by commuters and verified through community votes. Guests see only reports that staff have approved.
          </p>
        </div>
        {session.role !== 'guest' && !formOpen && (
          <Button size="sm" onClick={() => setFormOpen(true)}>
            <Plus />
            Report a closure
          </Button>
        )}
      </div>

      {session.role === 'guest' && (
        <LoginPrompt message="As a guest you can read community reports that an admin has approved. Log in or create an account to report a closure and vote on reports." />
      )}

      <div className={cn('grid gap-4', formOpen && 'lg:grid-cols-[24rem_1fr]')}>
        {formOpen && (
          <ReportForm
            point={point}
            onPoint={onPoint}
            picking={picking}
            onPickStart={onPickStart}
            onPickCancel={onPickCancel}
            onCancel={closeForm}
            onDone={(id) => {
              closeForm()
              onSelect(id)
            }}
          />
        )}

        {list.length ? (
          <ul
            className={cn(
              'grid content-start gap-3',
              formOpen ? 'sm:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-3',
            )}
          >
            {list.map((r) => (
              <li
                key={r.id}
                id={`report-${r.id}`}
                className={cn(
                  'scroll-mt-24 rounded-xl border border-border bg-card p-4 shadow-xs',
                  selectedId === r.id && 'border-primary ring-1 ring-primary/40',
                )}
              >
                <ReportCard report={r} onShow={() => onSelect(r.id)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
            No community reports yet.
          </p>
        )}
      </div>
    </section>
  )
}