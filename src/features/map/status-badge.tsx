import { cn } from '@/lib/utils'

const STYLES: Record<string, string> = {
  Ongoing: 'bg-red-100 text-red-800',
  Upcoming: 'bg-amber-100 text-amber-800',
  Completed: 'bg-gray-200 text-gray-700',
}

export function ActivityStatusBadge({ status }: { status: string }) {
  return (
    <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', STYLES[status] ?? 'bg-gray-200 text-gray-700')}>
      {status}
    </span>
  )
}

export function SampleTag() {
  return (
    <span className="rounded-full border border-dashed border-border px-2 py-0.5 text-[11px] text-muted-foreground">
      Sample data
    </span>
  )
}