import { todayMY } from '@/lib/format'
import type { Zone } from '@/types'

export type PeriodStatus = 'Upcoming' | 'Ongoing' | 'Completed'

export function periodStatus(z: Pick<Zone, 'startDate' | 'endDate'>): PeriodStatus {
  const today = todayMY()
  if (today < z.startDate) return 'Upcoming'
  if (today > z.endDate) return 'Completed'
  return 'Ongoing'
}