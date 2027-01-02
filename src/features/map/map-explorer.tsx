'use client'

import { ActivityStatusBadge, SampleTag } from './status-badge'
import { Input } from './input'
import { Button } from '@/components/ui/button'
import { formatRange } from '@/lib/format'
import { periodStatus } from './period-status'
import { canSee, reportStatus, useReports } from '@/lib/reports'
import { MAP_CENTER, SAMPLE_STATIONS } from '@/lib/sample-data'
import { useSession } from '@/lib/session'
import { useSession as useAppSession } from '@/lib/useAppState'
import { createSeed } from '@/lib/mockData'
import { ZONE_TYPES, type Zone, type ZoneType } from '@/lib/types'
import { ZONE_META } from '@/lib/zone-meta'
import { cn } from '@/lib/utils'
import {
  AlertTriangle,
  ArrowUpDown,
  Bike,
  Car,
  ChevronDown,
  ChevronUp,
  Circle,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  Pencil,
  Plus,
  RotateCcw,
  Route as RouteIcon,
  TrainFront,
  Users,
  type LucideIcon,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useMemo, useRef, useState, useEffect, type FormEvent } from 'react'
import { useSearchParams } from "next/navigation";
import { useAuth } from '@/features/auth/AuthContext'
import { CommunityPanel } from './community-panel'
import { distM, fetchRoute, formatDuration, geocode, type Mode, type RouteInfo, type Target } from './routing'
import { STATION_NEARBY_M, STATION_STATUS } from './station-meta'

const MapCanvas = dynamic(() => import('./map-canvas'), {
  ssr: false,
  loading: () => (
    <div className="flex size-full items-center justify-center bg-muted text-sm text-muted-foreground" role="status">
      Loading map…
    </div>
  ),
})

const ROUTE_BUFFER_M = 150
const DEST_BUFFER_M = 500
const MY_LOCATION = 'My location'
const DEFAULT_ORIGIN: Target = { lat: MAP_CENTER[0], lng: MAP_CENTER[1], label: 'Map centre' }

const MODE_OPTIONS = [
  { key: 'car', label: 'Car', icon: Car },
  { key: 'motor', label: 'Motor', icon: Bike },
  { key: 'transit', label: 'Transit', icon: TrainFront },
  { key: 'walk', label: 'Walk', icon: Footprints },
] as const

// One shape for "something that can block a route": an official zone or a community report
type Hazard = {
  id: string
  name: string
  type: ZoneType
  lat: number
  lng: number
  alternativeRoute?: string
  community: boolean
}

function findZone(zones: Zone[], q: string) {
  const lower = q.toLowerCase()
  return zones.find((z) => [z.name, z.area, z.description].some((t) => t.toLowerCase().includes(lower)))
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function LegendMarker({
  color,
  icon: Icon,
  square = false,
  dashed = false,
  ring = false,
}: {
  color: string
  icon: LucideIcon
  square?: boolean
  dashed?: boolean
  ring?: boolean
}) {
  return (
    <span
      className={cn(
        'flex size-5 shrink-0 items-center justify-center border-2 text-white shadow-sm',
        square ? 'rounded-md' : 'rounded-full',
        dashed ? 'border-dashed' : 'border-solid',
        ring && 'ring-2 ring-[#1e3a6e]/60',
      )}
      style={{ backgroundColor: color, borderColor: '#94a3b8' }}
      aria-hidden="true"
    >
      <Icon className="size-3" />
    </span>
  )
}

export function MapExplorer({ staffMode = false }: { staffMode?: boolean } = {}) {
  const searchParams = useSearchParams()
  const { currentUser } = useAuth()
  const canManageClosures =
    staffMode &&
    (currentUser?.role === 'admin' ||
      (currentUser?.permissions ?? []).includes('closures'))
  const canManageStations =
    staffMode &&
    (currentUser?.role === 'admin' ||
      (currentUser?.permissions ?? []).includes('stations'))

  const zoneParam = searchParams.get('zone')
  const { zones, announcements } = useMemo(() => createSeed(), [])

  // who is logged in + community reports
  const session = useSession()
  const appSession = useAppSession()
  const stations = appSession.state?.stations ?? SAMPLE_STATIONS
  const allReports = useReports()
  const [showCommunity, setShowCommunity] = useState(true)
  const [picking, setPicking] = useState(false)
  const [pickedPoint, setPickedPoint] = useState<{ lat: number; lng: number } | null>(null)

  const [fromQuery, setFromQuery] = useState('')
  const [toQuery, setToQuery] = useState('')
  const [mode, setMode] = useState<Mode>('car')
  const [visible, setVisible] = useState<Record<ZoneType, boolean>>({
    construction: true,
    'road-closure': true,
    pedestrian: true,
    business: true,
  })
  const [hideCompleted, setHideCompleted] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    zoneParam && zones.some((zone) => zone.id === zoneParam) ? zoneParam : null,
  )
  const [resetKey, setResetKey] = useState(0)
  const [tab, setTab] = useState<'route' | 'locations'>('locations')
  const [showLegend, setShowLegend] = useState(true)

  const [searching, setSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [origin, setOrigin] = useState<Target | null>(null)
  const [target, setTarget] = useState<Target | null>(null)
  const [route, setRoute] = useState<RouteInfo | null>(null)
  const routeRequest = useRef(0)
  const [myPos, setMyPos] = useState<Target | null>(null)

  useEffect(() => {
    if (!zoneParam) return

    const exists = zones.find(zone => zone.id === zoneParam)

    if (exists) {
      setTimeout(() => {
        scrollToId('closures-heading')
      }, 300)
    }
  }, [zoneParam, zones])

  const filtered = useMemo(
    () =>
      zones
        .filter((z) => visible[z.type])
        .filter((z) => !hideCompleted || periodStatus(z) !== 'Completed'),
    [zones, visible, hideCompleted],
  )

  // reports this person is allowed to see (guest: verified/approved only), respecting the type chips
  const visibleReports = useMemo(
    () => allReports.filter((r) => canSee(r, session.role, session.id)).filter((r) => visible[r.type]),
    [allReports, session.role, session.id, visible],
  )
  const mapReports = useMemo(() => (showCommunity ? visibleReports : []), [showCommunity, visibleReports])

  const counts = useMemo(() => {
    const c = { construction: 0, 'road-closure': 0, pedestrian: 0, business: 0 } as Record<ZoneType, number>
    zones.forEach((z) => c[z.type]++)
    return c
  }, [zones])

  // closures section below the map: active first, then upcoming, then completed
  const closures = useMemo(() => {
    const order: Record<string, number> = { Active: 0, Ongoing: 0, Upcoming: 1, Completed: 2 }
    return zones
      .filter((z) => z.type === 'road-closure')
      .filter((z) => !hideCompleted || periodStatus(z) !== 'Completed')
      .sort((a, b) => (order[periodStatus(a)] ?? 1) - (order[periodStatus(b)] ?? 1))
  }, [zones, hideCompleted])

  // everything that can block a trip: official zones + verified/approved community reports
  const hazards = useMemo<Hazard[]>(
    () => [
      ...filtered.map((z) => ({
        id: z.id,
        name: z.name,
        type: z.type,
        lat: z.lat,
        lng: z.lng,
        alternativeRoute: z.alternativeRoute ?? undefined,
        community: false,
      })),
      ...mapReports
        .filter((r) => ['verified', 'approved'].includes(reportStatus(r)))
        .map((r) => ({
          id: r.id,
          name: r.roadName,
          type: r.type,
          lat: r.lat,
          lng: r.lng,
          alternativeRoute: r.alternativeRoute,
          community: true,
        })),
    ],
    [filtered, mapReports],
  )

  // works that affect the trip. Only the road/footpath parts can be blocked (not the LRT ride).
  const affected = useMemo(() => {
    if (!target) return []
    const groundCoords = route ? route.segments.filter((s) => s.mode !== 'transit').flatMap((s) => s.coords) : []
    return hazards.filter((z) => {
      const nearDest = distM(z, target) <= DEST_BUFFER_M
      const onRoute =
        (z.type === 'road-closure' || z.type === 'construction') &&
        groundCoords.some(([lat, lng]) => distM(z, { lat, lng }) <= ROUTE_BUFFER_M)
      return nearDest || onRoute
    })
  }, [hazards, target, route])

  const affectedIds = useMemo(() => affected.map((z) => z.id), [affected])

  // station cards below the map: each station with the closures/works within 500 m
  const stationCards = useMemo(
    () =>
      stations.map((s) => ({
        station: s,
        nearby: hazards.filter(
          (h) => (h.type === 'road-closure' || h.type === 'construction') && distM(s, h) <= STATION_NEARBY_M,
        ),
      })),
    [hazards, stations],
  )

  async function resolvePlace(q: string): Promise<Target | null> {
    if (q.toLowerCase() === MY_LOCATION.toLowerCase() && myPos) return myPos
    const local = findZone(zones, q)
    if (local) return { lat: local.lat, lng: local.lng, label: local.name, zoneId: local.id }
    return geocode(q)
  }

  async function runRoute(from: Target, to: Target, m: Mode) {
    const id = ++routeRequest.current
    try {
      const result = await fetchRoute(from, to, m, stations)
      if (id !== routeRequest.current) return // a newer request replaced this one
      setRoute(result)
      setError(null)
    } catch {
      if (id !== routeRequest.current) return
      setRoute(null)
      setError('Route unavailable right now. Showing the locations only.')
    }
  }

  async function handleSearch(e: FormEvent) {
    e.preventDefault()
    const f = fromQuery.trim()
    const t = toQuery.trim()
    if (!t) {
      setError('Enter a destination.')
      return
    }
    setSearching(true)
    setError(null)
    try {
      let from = DEFAULT_ORIGIN
      if (f) {
        const r = await resolvePlace(f)
        if (!r) {
          setError('Starting point not found. Try a road name or neighbourhood.')
          return
        }
        from = r
      }
      const dest = await resolvePlace(t)
      if (!dest) {
        setError('Destination not found. Try a road name or neighbourhood.')
        return
      }
      setOrigin(from)
      setTarget(dest)
      setSelectedId(dest.zoneId ?? null)
      setTab('route')
      await runRoute(from, dest, mode)
    } catch {
      setError('Search failed. Check your connection and try again.')
    } finally {
      setSearching(false)
    }
  }

  function changeMode(m: Mode) {
    setMode(m)
    if (origin && target) runRoute(origin, target, m)
  }

  function useMyLocation() {
    if (!navigator.geolocation) return setError('Location is not supported on this device.')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const me: Target = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: MY_LOCATION }
        setMyPos(me)
        setFromQuery(MY_LOCATION)
        setError(null)
        if (target) {
          setOrigin(me)
          runRoute(me, target, mode)
        }
      },
      () => setError('Could not get your location. Allow location access and try again.'),
    )
  }

  function swap() {
    setFromQuery(toQuery)
    setToQuery(fromQuery)
    if (origin && target) {
      setOrigin(target)
      setTarget(origin)
      runRoute(target, origin, mode)
    }
  }

  function clearAll() {
    setFromQuery('')
    setToQuery('')
    setOrigin(null)
    setTarget(null)
    setRoute(null)
    setError(null)
    setSelectedId(null)
    setTab('locations')
    setResetKey((k) => k + 1)
  }

  // select something and bring the map into view
  function showOnMap(id: string) {
    setSelectedId(id)
    scrollToId('map-region')
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 lg:grid-cols-[22rem_1fr]">
        <aside className="flex flex-col gap-3 lg:max-h-[calc(100svh-12rem)] lg:min-h-[36rem]" aria-label="Map controls">
          {/* Route planner */}
          <form
            onSubmit={handleSearch}
            role="search"
            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs"
          >
            <div className="grid grid-cols-[1rem_1fr_2rem] items-center gap-x-2 gap-y-2">
              <Circle className="size-3.5 text-green-600" aria-hidden="true" />
              <div className="relative">
                <label htmlFor="map-from" className="sr-only">
                  From
                </label>
                <Input
                  id="map-from"
                  placeholder="From (or map centre)"
                  className="pr-9"
                  value={fromQuery}
                  onChange={(e) => setFromQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={useMyLocation}
                  aria-label="Use my location as starting point"
                  title="Use my location"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-primary hover:opacity-80"
                >
                  <Navigation className="size-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={swap}
                aria-label="Swap from and to"
                title="Swap"
                className="col-start-3 row-span-2 row-start-1 flex size-8 items-center justify-center self-center rounded-md border border-border text-muted-foreground hover:bg-muted"
              >
                <ArrowUpDown className="size-4" />
              </button>

              <MapPin className="size-4 text-red-600" aria-hidden="true" />
              <div>
                <label htmlFor="map-to" className="sr-only">
                  To
                </label>
                <Input
                  id="map-to"
                  placeholder="To (road or neighbourhood)"
                  value={toQuery}
                  onChange={(e) => setToQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Transport mode */}
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Transport mode">
              {MODE_OPTIONS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={mode === key}
                  onClick={() => changeMode(key)}
                  className={cn(
                    'flex flex-col items-center gap-0.5 rounded-md border px-1 py-1.5 text-[11px] transition-colors',
                    mode === key
                      ? 'border-transparent bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <Button type="submit" size="sm" className="flex-1" disabled={searching}>
                <RouteIcon />
                {searching ? 'Finding route…' : 'Find route'}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={clearAll}>
                <RotateCcw />
                Reset
              </Button>
            </div>

            {error && (
              <p className="text-xs text-destructive" role="alert">
                {error}
              </p>
            )}
          </form>

          {/* Filter chips */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Show on map">
              {ZONE_TYPES.map((t) => {
                const meta = ZONE_META[t]
                const Icon = meta.icon
                const on = visible[t]
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setVisible((v) => ({ ...v, [t]: !v[t] }))}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors',
                      on ? 'border-transparent text-white' : 'border-border bg-card text-muted-foreground hover:bg-muted',
                    )}
                    style={on ? { backgroundColor: meta.color } : undefined}
                  >
                    <Icon className="size-3" aria-hidden="true" />
                    {meta.label}
                    <span className="tabular-nums opacity-80">{counts[t]}</span>
                  </button>
                )
              })}

              {/* Community layer on/off */}
              <button
                type="button"
                aria-pressed={showCommunity}
                onClick={() => setShowCommunity((s) => !s)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors',
                  showCommunity
                    ? 'border-transparent bg-foreground text-background'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted',
                )}
              >
                <Users className="size-3" aria-hidden="true" />
                Community
                <span className="tabular-nums opacity-80">{visibleReports.length}</span>
              </button>
            </div>
            <label className="flex cursor-pointer items-center gap-2 px-1 text-xs text-foreground">
              <input
                type="checkbox"
                checked={hideCompleted}
                onChange={(e) => setHideCompleted(e.target.checked)}
                className="size-3.5 accent-primary"
              />
              Hide completed works
            </label>
          </div>

          {/* Tabs: Route / All locations */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs">
            <div className="grid grid-cols-2 border-b border-border text-sm" role="tablist">
              {(
                [
                  ['route', 'Route'],
                  ['locations', `All locations (${filtered.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={cn(
                    'px-3 py-2.5 transition-colors hover:bg-muted',
                    tab === key
                      ? 'border-b-2 border-foreground font-medium text-foreground'
                      : 'text-muted-foreground',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'route' ? (
              <div className="flex-1 overflow-y-auto p-4 text-sm" aria-live="polite">
                {!target ? (
                  <p className="py-6 text-center text-xs text-muted-foreground">
                    Enter a destination, pick how you&apos;re travelling, and press Find route.
                  </p>
                ) : (
                  <>
                    <p className="text-xs text-muted-foreground">
                      {origin?.label ?? 'Map centre'} →{' '}
                      <span className="font-medium text-foreground">{target.label}</span>
                    </p>
                    {route && (
                      <p className="mt-1 font-semibold text-foreground">
                        {formatDuration(route.minutes)} · {route.distanceKm.toFixed(1)} km
                      </p>
                    )}
                    {route && route.steps.length > 0 && (
                      <ol className="mt-2 flex list-decimal flex-col gap-1 pl-4 text-xs text-foreground">
                        {route.steps.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ol>
                    )}
                    {route?.note && <p className="mt-2 text-[11px] italic text-muted-foreground">{route.note}</p>}

                    {affected.length > 0 ? (
                      <>
                        <p className="mt-3 text-xs font-semibold text-destructive">
                          {affected.length} work{affected.length === 1 ? '' : 's'} on or near your route
                        </p>
                        <ul className="mt-2 flex flex-col divide-y divide-border">
                          {affected.map((z) => (
                            <li key={z.id} className="py-2">
                              <button
                                type="button"
                                onClick={() => setSelectedId(z.id)}
                                className="flex w-full items-start gap-2 text-left text-xs"
                              >
                                <AlertTriangle
                                  className="mt-0.5 size-3.5 shrink-0"
                                  style={{ color: ZONE_META[z.type].color }}
                                  aria-hidden="true"
                                />
                                <span>
                                  <span className="font-medium text-foreground">{z.name}</span>
                                  <span className="text-muted-foreground"> · {ZONE_META[z.type].label}</span>
                                  {z.community && <span className="text-muted-foreground"> · Community</span>}
                                  {z.alternativeRoute && (
                                    <span className="mt-0.5 block text-foreground">
                                      <b>Alt. route:</b> {z.alternativeRoute}
                                    </span>
                                  )}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : (
                      <p className="mt-3 text-xs text-muted-foreground">No known closures or works on this route.</p>
                    )}
                  </>
                )}
              </div>
            ) : filtered.length ? (
              <ul className="max-h-80 flex-1 overflow-y-auto lg:max-h-none">
                {filtered.map((z) => {
                  const meta = ZONE_META[z.type]
                  return (
                    <li key={z.id} className="border-b border-border last:border-0">
                      <button
                        type="button"
                        onClick={() => setSelectedId(z.id)}
                        aria-pressed={selectedId === z.id}
                        className={cn(
                          'flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none',
                          selectedId === z.id && 'bg-accent hover:bg-accent',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className="size-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: meta.color }}
                            aria-hidden="true"
                          />
                          <span className="text-sm font-medium text-foreground">{z.name}</span>
                        </span>
                        <span className="flex items-center gap-2 pl-4.5">
                          <span className="text-xs text-muted-foreground">
                            {meta.label} · {z.area}
                          </span>
                          <ActivityStatusBadge status={periodStatus(z)} />
                        </span>
                        {z.alternativeRoute && (
                          <span className="pl-4.5 text-xs text-foreground">
                            <span className="font-medium">Alt. route: </span>
                            {z.alternativeRoute}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">No locations match your filters.</p>
            )}
          </div>


          <div className="flex items-center justify-between">
            <SampleTag />
            <Button variant="ghost" size="sm" onClick={() => setResetKey((k) => k + 1)}>
              <LocateFixed />
              Recentre map
            </Button>
          </div>
        </aside>

        {/* Map */}
        <div
            id="map-region"
            className="relative isolate z-0 order-first h-[60svh] min-h-96 overflow-hidden rounded-xl border border-border shadow-xs lg:order-none lg:h-auto lg:min-h-[36rem]"
            >
          {picking && (
            <div className="pointer-events-none absolute top-3 left-1/2 z-[400] -translate-x-1/2 rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow">
              Click the map to place the pin
            </div>
          )}
          <MapCanvas
            zones={filtered}
            stations={stations}
            announcements={announcements}
            selectedId={selectedId}
            onSelect={setSelectedId}
            resetKey={resetKey}
            target={target}
            route={route}
            origin={origin}
            affectedIds={affectedIds}
            reports={mapReports}
            pickMode={picking}
            pickedPoint={pickedPoint}
            onPick={(p) => {
              setPickedPoint(p)
              setPicking(false)
              scrollToId('community-section') // take the reporter back to their form
            }}
            onOpenReport={(id) => {
            setSelectedId(id)
            scrollToId(`report-${id}`)
            }}
          />
          <div className="pointer-events-none absolute right-3 bottom-6 z-[400] flex flex-col items-end gap-1.5">
            {showLegend && (
              <div className="rounded-lg border border-border bg-card/95 p-3 shadow-sm">
                <ul className="flex flex-col gap-1.5">
                    {ZONE_TYPES.map((t) => (
                        <li key={t} className="flex items-center gap-2 text-xs text-foreground">
                        <LegendMarker color={ZONE_META[t].color} icon={ZONE_META[t].icon} />
                        {ZONE_META[t].label}
                        </li>
                    ))}

                    <li className="mt-1 border-t border-border pt-1.5 text-[11px] font-medium text-muted-foreground">
                        Community reports (square, same icon as its type)
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <LegendMarker color={ZONE_META['road-closure'].color} icon={ZONE_META['road-closure'].icon} square dashed />
                        Unverified (dashed)
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <LegendMarker color={ZONE_META['road-closure'].color} icon={ZONE_META['road-closure'].icon} square />
                        Verified by community
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <LegendMarker color={ZONE_META['road-closure'].color} icon={ZONE_META['road-closure'].icon} square ring />
                        Approved by admin
                    </li>

                    <li className="mt-1 border-t border-border pt-1.5 text-[11px] font-medium text-muted-foreground">LRT</li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <span className="size-3 rounded-full border-2 border-white bg-violet-600 shadow-sm" aria-hidden="true" />
                        Station (open)
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <span className="size-3 rounded-full border-2 border-dashed border-violet-600 bg-white" aria-hidden="true" />
                        Station (under construction)
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <span className="size-3 rounded-full border-2 border-gray-500 bg-gray-300" aria-hidden="true" />
                        Station (planned)
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <span className="h-0 w-3 border-t-2 border-dashed border-primary" aria-hidden="true" />
                        Indicative alignment
                    </li>

                    <li className="mt-1 border-t border-border pt-1.5 text-[11px] font-medium text-muted-foreground">Route</li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <span className="h-0 w-3 border-t-4 border-blue-500" aria-hidden="true" />
                        Your route
                    </li>
                    <li className="flex items-center gap-2 text-xs text-foreground">
                        <span className="size-3 rounded-full border-2 border-red-500" aria-hidden="true" />
                        Affects your route
                    </li>
                </ul>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowLegend((s) => !s)}
              aria-expanded={showLegend}
              className="pointer-events-auto flex items-center gap-1 rounded-md border border-border bg-card/95 px-2.5 py-1 text-xs text-foreground shadow-sm hover:bg-muted"
            >
              Legend
              {showLegend ? <ChevronDown className="size-3" /> : <ChevronUp className="size-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Road closure details */}
      <section aria-labelledby="closures-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2">
            <h2 id="closures-heading" className="text-lg font-semibold text-foreground">
              Road closures
            </h2>
            <span className="text-xs text-muted-foreground">
              {closures.length} closure{closures.length === 1 ? '' : 's'}
            </span>
          </div>
          {canManageClosures && (
            <Link href="/admin/closures/create" className="btn btn-primary">
              <Plus className="size-4" aria-hidden="true" />
              Add closure
            </Link>
          )}
        </div>
        {closures.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {closures.map((z) => (
              <li
                key={z.id}
                className="flex flex-col gap-2 rounded-xl border border-border border-l-4 bg-card p-4 shadow-xs"
                style={{ borderLeftColor: ZONE_META['road-closure'].color }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{z.name}</p>
                    <p className="text-xs text-muted-foreground">{z.area}</p>
                  </div>
                  <ActivityStatusBadge status={periodStatus(z)} />
                </div>
                <p className="text-xs text-foreground">{z.description}</p>
                <p className="text-xs text-foreground">
                  <b>Dates:</b> {formatRange(z.startDate, z.endDate)}
                </p>
                {z.alternativeRoute && (
                  <p className="text-xs text-foreground">
                    <b>Alternative route:</b> {z.alternativeRoute}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => showOnMap(z.id)}>
                    <MapPin />
                    View on map
                  </Button>
                  {canManageClosures && (
                    <Link href={`/admin/closures/${z.id}`} className="btn btn-outline">
                      <Pencil className="size-4" aria-hidden="true" />
                      Edit
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
            No road closures at the moment.
          </p>
        )}
      </section>

      {/* LRT stations */}
      {stations.length > 0 && (
        <section aria-labelledby="stations-heading" className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2 id="stations-heading" className="text-lg font-semibold text-foreground">
                LRT stations
              </h2>
              <span className="text-xs text-muted-foreground">
                {stations.length} station{stations.length === 1 ? '' : 's'}
              </span>
            </div>
            {canManageStations && (
              <Link href="/admin/stations/create" className="btn btn-primary">
                <Plus className="size-4" aria-hidden="true" />
                Add station
              </Link>
            )}
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {stationCards.map(({ station: s, nearby }) => {
              const st = STATION_STATUS[s.status]
              return (
                <li
                  key={s.id}
                  className="flex flex-col gap-2 rounded-xl border border-border border-l-4 bg-card p-4 shadow-xs"
                  style={{ borderLeftColor: '#7c3aed' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-foreground">{s.name}</p>
                    <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium', st.cls)}>
                      {st.label}
                    </span>
                  </div>
                  {s.facilities?.length ? (
                    <p className="text-xs text-muted-foreground">{s.facilities.join(' · ')}</p>
                  ) : null}
                  <div className="border-t border-border pt-2 text-xs">
                    <p className="font-medium text-foreground">Nearby within {STATION_NEARBY_M} m</p>
                    {nearby.length ? (
                      <ul className="mt-1 flex flex-col gap-1">
                        {nearby.map((n) => (
                          <li key={n.id} className="text-foreground">
                            {n.name} · {ZONE_META[n.type].label}
                            {n.community && <span className="text-muted-foreground"> (community)</span>}
                            {n.alternativeRoute && (
                              <span className="block text-muted-foreground">Alt. route: {n.alternativeRoute}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-muted-foreground">No known closures or works nearby.</p>
                    )}
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => showOnMap(s.id)}>
                      <MapPin />
                      View on map
                    </Button>
                    {canManageStations && (
                      <Link href={`/admin/stations/${s.id}`} className="btn btn-outline">
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {/* Community reports (full width, below the map) */}
      <CommunityPanel
        selectedId={selectedId}
        onSelect={showOnMap}
        point={pickedPoint}
        onPoint={setPickedPoint}
        picking={picking}
        onPickStart={() => {
          setPicking(true)
          scrollToId('map-region')
        }}
        onPickCancel={() => setPicking(false)}
      />
    </div>
  )
}