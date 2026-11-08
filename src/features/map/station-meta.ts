import type { StationStatus } from '@/lib/sample-data'

// How close a closure must be to a station to be listed as "nearby"
export const STATION_NEARBY_M = 500

export const STATION_STATUS: Record<StationStatus, { label: string; cls: string }> = {
  open: { label: 'Open', cls: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300' },
  'under-construction': {
    label: 'Under construction',
    cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  },
  planned: { label: 'Planned', cls: 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
}