import { SAMPLE_ALIGNMENT, SAMPLE_STATIONS, type Station } from '@/lib/sample-data'

export type Mode = 'car' | 'motor' | 'transit' | 'walk'
export type LatLng = { lat: number; lng: number }
export type Target = { lat: number; lng: number; label: string; zoneId?: string }
export type Segment = { mode: 'drive' | 'walk' | 'transit'; coords: [number, number][] }
export type RouteInfo = {
  coords: [number, number][]
  segments: Segment[]
  distanceKm: number
  minutes: number
  steps: string[]
  note?: string
}

const LRT_SPEED_KMH = 35
const LRT_WAIT_MIN = 6
const MOTOR_FACTOR = 0.85

export function distM(a: LatLng, b: LatLng) {
  const R = 6371000
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

export function formatDuration(min: number) {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h} hr ${m} min` : `${h} hr`
}

export async function geocode(q: string): Promise<Target | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=my&q=${encodeURIComponent(q)}`
  const res = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!res.ok) throw new Error('geocode failed')
  const data = (await res.json()) as { lat: string; lon: string; display_name: string }[]
  if (!data.length) return null
  return {
    lat: Number(data[0].lat),
    lng: Number(data[0].lon),
    label: data[0].display_name.split(',').slice(0, 2).join(','),
  }
}

type Leg = { coords: [number, number][]; distanceKm: number; minutes: number }

// The OSM Germany server uses "driving" in the URL for every profile.
async function osrm(from: LatLng, to: LatLng, profile: 'car' | 'foot'): Promise<Leg> {
  const url = `https://routing.openstreetmap.de/routed-${profile}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`
  const res = await fetch(url)
  if (!res.ok) throw new Error('route failed')
  const data = await res.json()
  const r = data.routes?.[0]
  if (!r) throw new Error('no route')
  return {
    coords: r.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng] as [number, number]),
    distanceKm: r.distance / 1000,
    minutes: Math.max(1, Math.round(r.duration / 60)),
  }
}

const alignment = SAMPLE_ALIGNMENT as [number, number][]

// Only stations that are open can be used for a transit trip.
function openStations(stations: Station[]) {
  return stations.filter((s) => s.status === 'open')
}

function nearestStation(p: LatLng, stations: Station[]): Station {
  return openStations(stations).reduce((best, s) => (distM(p, s) < distM(p, best) ? s : best))
}

function nearestIndex(p: LatLng) {
  let bi = 0
  let bd = Infinity
  alignment.forEach(([lat, lng], i) => {
    const d = distM(p, { lat, lng })
    if (d < bd) {
      bd = d
      bi = i
    }
  })
  return bi
}

function lineBetween(a: LatLng, b: LatLng): [number, number][] {
  const i = nearestIndex(a)
  const j = nearestIndex(b)
  return i <= j ? alignment.slice(i, j + 1) : alignment.slice(j, i + 1).reverse()
}

function pathLengthKm(coords: [number, number][]) {
  let m = 0
  for (let i = 1; i < coords.length; i++) {
    m += distM({ lat: coords[i - 1][0], lng: coords[i - 1][1] }, { lat: coords[i][0], lng: coords[i][1] })
  }
  return m / 1000
}

export async function fetchRoute(from: LatLng & { label?: string }, to: Target, mode: Mode, stations: Station[] = SAMPLE_STATIONS): Promise<RouteInfo> {
  if (mode === 'walk') {
    const r = await osrm(from, to, 'foot')
    return { ...r, segments: [{ mode: 'walk', coords: r.coords }], steps: [] }
  }

  if (mode === 'car' || mode === 'motor') {
    const r = await osrm(from, to, 'car')
    return {
      ...r,
      minutes: mode === 'motor' ? Math.max(1, Math.round(r.minutes * MOTOR_FACTOR)) : r.minutes,
      segments: [{ mode: 'drive', coords: r.coords }],
      steps: [],
      note: mode === 'motor' ? 'Motorcycle time is estimated from the car route.' : undefined,
    }
  }

  // transit: walk -> LRT -> walk
  if (openStations(stations).length < 2) throw new Error('not enough open stations')

  const s1 = nearestStation(from, stations)
  const s2 = nearestStation(to, stations)
  if (s1.id === s2.id) {
    const w = await fetchRoute(from, to, 'walk', stations)
    return { ...w, note: `Both places are closest to ${s1.name}, so walking is suggested.` }
  }

  const [w1, w2] = await Promise.all([osrm(from, s1, 'foot'), osrm(s2, to, 'foot')])
  const line = lineBetween(s1, s2)
  const lineKm = pathLengthKm(line)
  const rideMin = Math.round((lineKm / LRT_SPEED_KMH) * 60) + LRT_WAIT_MIN
  const segments: Segment[] = [
    { mode: 'walk', coords: w1.coords },
    { mode: 'transit', coords: line },
    { mode: 'walk', coords: w2.coords },
  ]
  return {
    coords: segments.flatMap((s) => s.coords),
    segments,
    distanceKm: w1.distanceKm + lineKm + w2.distanceKm,
    minutes: w1.minutes + rideMin + w2.minutes,
    steps: [
      `Walk ${Math.round(w1.distanceKm * 1000)} m to ${s1.name}`,
      `Ride the Mutiara Line to ${s2.name} (about ${formatDuration(rideMin)} including waiting)`,
      `Walk ${Math.round(w2.distanceKm * 1000)} m to ${to.label}`,
    ],
    note: 'Indicative only: LRT timing is estimated, not a live timetable.',
  }
}