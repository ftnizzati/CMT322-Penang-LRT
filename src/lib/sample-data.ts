import { createSeed } from '@/lib/mockData'

export type StationStatus = 'open' | 'under-construction' | 'planned'

export type Station = {
  id: string
  name: string
  lat: number
  lng: number
  status: StationStatus
  facilities?: string[]
}

export const MAP_ZOOM = 12

const FALLBACK_CENTER: [number, number] = [5.4141, 100.3288] // George Town, only used if there are no zones

const points: [number, number][] = createSeed().zones.map((z) => [z.lat, z.lng])

export const MAP_CENTER: [number, number] = points.length
  ? [
      points.reduce((sum, p) => sum + p[0], 0) / points.length,
      points.reduce((sum, p) => sum + p[1], 0) / points.length,
    ]
  : FALLBACK_CENTER

// Placeholder line: your zone locations joined north to south.
// Replace with the real LRT alignment coordinates later.
const ordered = Array.from(
  new Map<string, [number, number]>(points.map((p) => [p.join(','), p] as [string, [number, number]])).values(),
).sort((a, b) => b[0] - a[0])

export const SAMPLE_ALIGNMENT: [number, number][] =
  ordered.length >= 2
    ? ordered
    : [
        [MAP_CENTER[0] + 0.02, MAP_CENTER[1] + 0.02],
        [MAP_CENTER[0] - 0.02, MAP_CENTER[1] - 0.02],
      ]

// Placeholder stations: spread along the line and nudged ~150 m off the zone markers,
// so they stay visible and sit within 500 m of a zone. Replace with real coordinates later.
const stationAt = (fraction: number) => {
  const [lat, lng] = SAMPLE_ALIGNMENT[Math.round((SAMPLE_ALIGNMENT.length - 1) * fraction)]
  return { lat: lat + 0.0012, lng: lng + 0.0012 }
}

export const SAMPLE_STATIONS: Station[] = [
  { id: 's1', name: 'Station A (sample)', ...stationAt(0), status: 'open', facilities: ['Lift', 'Parking'] },
  { id: 's2', name: 'Station B (sample)', ...stationAt(0.33), status: 'open' },
  { id: 's3', name: 'Station C (sample)', ...stationAt(0.66), status: 'under-construction' },
  { id: 's4', name: 'Station D (sample)', ...stationAt(1), status: 'planned' },
]