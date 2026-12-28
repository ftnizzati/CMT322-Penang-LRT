'use client'

import 'leaflet/dist/leaflet.css'

import { formatRange } from '@/lib/format'
import { reportStatus, type Report } from '@/lib/reports'
import {
  MAP_CENTER,
  MAP_ZOOM,
  SAMPLE_ALIGNMENT,
  type Station,
  type StationStatus,
} from '@/lib/sample-data'
import type { Announcement, Zone, ZoneType } from '@/lib/types'
import { ZONE_META } from '@/lib/zone-meta'
import L from 'leaflet'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import { periodStatus } from './period-status'
import { ReportSummary } from './report-summary'
import { distM, type RouteInfo, type Target } from './routing'
import { STATION_NEARBY_M, STATION_STATUS } from './station-meta'

type Point = { lat: number; lng: number }

const SEGMENT_STYLE = {
  drive: { color: '#3b82f6', weight: 6, opacity: 0.85 },
  walk: { color: '#0ea5e9', weight: 5, opacity: 0.9, dashArray: '1 9', lineCap: 'round' as const },
  transit: { color: '#7c3aed', weight: 6, opacity: 0.9 },
}

const STATION_PATH: Record<StationStatus, L.PathOptions> = {
  open: { color: '#ffffff', weight: 2, fillColor: '#7c3aed', fillOpacity: 1 },
  'under-construction': { color: '#7c3aed', weight: 3, dashArray: '3 3', fillColor: '#ffffff', fillOpacity: 1 },
  planned: { color: '#6b7280', weight: 2, fillColor: '#d1d5db', fillOpacity: 1 },
}

type Nearby = { id: string; name: string; type: ZoneType; alt?: string; community: boolean }

// Icons are cached: react-leaflet replaces a marker's icon whenever the object changes,
// and rebuilding them on every render (e.g. each keystroke in the search box) is wasteful.
const iconCache = new Map<string, L.DivIcon>()
function cached(key: string, build: () => L.DivIcon) {
  let icon = iconCache.get(key)
  if (!icon) {
    icon = build()
    iconCache.set(key, icon)
  }
  return icon
}

function makeIcon(zone: Zone, selected: boolean, affected: boolean) {
  return cached(`z|${zone.type}|${selected}|${affected}`, () => buildIcon(zone, selected, affected))
}

function buildIcon(zone: Zone, selected: boolean, affected: boolean) {
  const meta = ZONE_META[zone.type]
  const Icon = meta.icon
  const svg = renderToStaticMarkup(<Icon size={16} color="#ffffff" strokeWidth={2.25} />)
  const size = selected ? 40 : 32
  const border = affected ? '#ef4444' : '#fff'
  const ring = affected ? ',0 0 0 4px rgba(239,68,68,.35)' : ''
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;background:${meta.color};border:3px solid ${border};border-radius:9999px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,.35)${ring}">${svg}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  })
}

// Community reports: rounded squares. Dashed border = not verified yet.
function makeReportIcon(report: Report, selected: boolean, affected: boolean) {
  const status = reportStatus(report)
  return cached(`r|${report.type}|${status}|${selected}|${affected}`, () => buildReportIcon(report, status, selected, affected))
}

function buildReportIcon(report: Report, status: ReturnType<typeof reportStatus>, selected: boolean, affected: boolean) {
  const meta = ZONE_META[report.type]
  const Icon = meta.icon
  const svg = renderToStaticMarkup(<Icon size={15} color="#ffffff" strokeWidth={2.25} />)
  const size = selected ? 38 : 30
  const borderStyle = status === 'verified' || status === 'approved' ? 'solid' : 'dashed'
  const opacity = status === 'disputed' || status === 'rejected' ? 0.55 : 1
  const ring = affected
    ? ',0 0 0 4px rgba(239,68,68,.35)'
    : status === 'approved'
      ? ',0 0 0 3px rgba(30,58,110,.55)'
      : ''
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;background:${meta.color};border:3px ${borderStyle} #fff;border-radius:8px;opacity:${opacity};display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(15,23,42,.35)${ring}">${svg}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  })
}

function escapeAttr(s: string) {
  return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
}

function makePin(color: string, label: string) {
  return cached(`p|${color}|${label}`, () => buildPin(color, label))
}

function buildPin(color: string, label: string) {
  return L.divIcon({
    className: '',
    html: `<div title="${escapeAttr(label)}" style="width:22px;height:22px;background:${color};border:3px solid #fff;border-radius:9999px;box-shadow:0 2px 6px rgba(15,23,42,.45)"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}

function Controller({
  focus,
  resetKey,
  target,
  route,
}: {
  focus: Point | null
  resetKey: number
  target: Target | null
  route: RouteInfo | null
}) {
  const map = useMap()
  const fLat = focus?.lat
  const fLng = focus?.lng

  useEffect(() => {
    if (fLat != null && fLng != null) map.flyTo([fLat, fLng], Math.max(map.getZoom(), 15), { duration: 0.6 })
  }, [fLat, fLng, map])
  useEffect(() => {
    if (resetKey) map.flyTo(MAP_CENTER, MAP_ZOOM, { duration: 0.6 })
  }, [resetKey, map])
  useEffect(() => {
    if (route && route.coords.length) {
      map.flyToBounds(L.latLngBounds(route.coords), { padding: [50, 50], duration: 0.8 })
    } else if (target) {
      map.flyTo([target.lat, target.lng], 16, { duration: 0.8 })
    }
  }, [target, route, map])
  return null
}

function ClickPicker({ active, onPick }: { active: boolean; onPick: (p: Point) => void }) {
  const map = useMap()
  useMapEvents({
    click(e) {
      if (active) onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  useEffect(() => {
    map.getContainer().style.cursor = active ? 'crosshair' : ''
  }, [active, map])
  return null
}

// Hover devices (mouse): a tooltip that appears on hover and disappears on its own.
// Touch devices: a small popup with a capped height, so it can never cover the map.
function MapInfo({
  canHover,
  offsetY = -14,
  children,
}: {
  canHover: boolean
  offsetY?: number
  children: ReactNode
}) {
  return canHover ? (
    <Tooltip direction="auto" offset={[0, offsetY]} opacity={1}>
      <div style={{ width: 240, whiteSpace: 'normal' }}>{children}</div>
    </Tooltip>
  ) : (
    <Popup maxWidth={240} minWidth={200} maxHeight={220}>
      {children}
    </Popup>
  )
}

function ZoneInfo({ zone, related, interactive }: { zone: Zone; related: Announcement[]; interactive: boolean }) {
  const meta = ZONE_META[zone.type]
  return (
    <div className="flex flex-col gap-1 font-sans">
      <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: meta.color }}>
        {meta.label} · {periodStatus(zone)}
      </span>
      <strong className="text-sm leading-snug text-foreground">{zone.name}</strong>
      <span className="text-xs text-muted-foreground">{zone.area}</span>
      <span className="line-clamp-3 text-xs text-foreground">{zone.description}</span>
      <span className="text-xs text-foreground">
        <b>Dates:</b> {formatRange(zone.startDate, zone.endDate)}
      </span>
      {zone.alternativeRoute && (
        <span className="line-clamp-2 text-xs text-foreground">
          <b>Alt. route:</b> {zone.alternativeRoute}
        </span>
      )}
      {related.length > 0 &&
        (interactive ? (
          <span className="flex flex-col gap-0.5 border-t border-border pt-1.5 text-xs">
            <b className="text-foreground">Related announcements</b>
            {related.map((a) => (
              <Link key={a.id} href={`/announcements?q=${encodeURIComponent(a.title)}`}>
                {a.title}
              </Link>
            ))}
          </span>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            {related.length} related announcement{related.length === 1 ? '' : 's'}
          </span>
        ))}
      <span className="text-[10px] italic text-muted-foreground">Sample data — not official information</span>
    </div>
  )
}

function StationInfo({ station, nearby }: { station: Station; nearby: Nearby[] }) {
  const st = STATION_STATUS[station.status]
  const shown = nearby.slice(0, 3)
  return (
    <div className="flex flex-col gap-1.5 font-sans">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-sm text-foreground">{station.name}</strong>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${st.cls}`}>{st.label}</span>
      </div>
      {station.facilities?.length ? (
        <span className="text-xs text-muted-foreground">{station.facilities.join(' · ')}</span>
      ) : null}
      <div className="border-t border-border pt-1.5 text-xs">
        <b className="text-foreground">Nearby within {STATION_NEARBY_M} m</b>
        {shown.length ? (
          <ul className="mt-1 flex flex-col gap-1">
            {shown.map((n) => (
              <li key={n.id} className="text-foreground">
                {n.name} · {ZONE_META[n.type].label}
                {n.community && <span className="text-muted-foreground"> (community)</span>}
                {n.alt && <span className="line-clamp-1 block text-muted-foreground">Alt. route: {n.alt}</span>}
              </li>
            ))}
            {nearby.length > shown.length && (
              <li className="text-muted-foreground">+{nearby.length - shown.length} more</li>
            )}
          </ul>
        ) : (
          <p className="mt-1 text-muted-foreground">No known closures or works nearby.</p>
        )}
      </div>
    </div>
  )
}

type OpenableLayer = {
  openPopup: () => unknown
  openTooltip: () => unknown
  closeTooltip: () => unknown
}

export default function MapCanvas({
  zones,
  stations,
  announcements,
  selectedId,
  onSelect,
  resetKey,
  target,
  route,
  origin,
  affectedIds,
  reports,
  pickMode,
  pickedPoint,
  onPick,
  onOpenReport,
}: {
  zones: Zone[]
  stations: Station[]
  announcements: Announcement[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  resetKey: number
  target: Target | null
  route: RouteInfo | null
  origin: Target | null
  affectedIds: string[]
  reports: Report[]
  pickMode: boolean
  pickedPoint: Point | null
  onPick: (p: Point) => void
  onOpenReport: (id: string) => void
}) {
  const markerRefs = useRef<Record<string, OpenableLayer | null>>({})
  const affectedSet = useMemo(() => new Set(affectedIds), [affectedIds])

  // true for a mouse, false for a phone or tablet
  const [canHover] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )

  // where to fly when something is selected: a zone, a community report, or a station
  const focus = useMemo<Point | null>(() => {
    const z = zones.find((x) => x.id === selectedId)
    if (z) return { lat: z.lat, lng: z.lng }
    const r = reports.find((x) => x.id === selectedId)
    if (r) return { lat: r.lat, lng: r.lng }
    const s = stations.find((x) => x.id === selectedId)
    return s ? { lat: s.lat, lng: s.lng } : null
  }, [zones, reports, stations, selectedId])

  // after flying to a selected item, show its info (tooltip on mouse, popup on touch)
  useEffect(() => {
    if (!selectedId) return
    const t = setTimeout(() => {
      const layer = markerRefs.current[selectedId]
      if (canHover) layer?.openTooltip()
      else layer?.openPopup()
    }, 650)
    return () => {
      clearTimeout(t)
      if (canHover) markerRefs.current[selectedId]?.closeTooltip()
    }
  }, [selectedId, canHover])

  const announcementById = useMemo(
    () => new Map(announcements.filter((a) => a.status === 'Published').map((a) => [a.id, a])),
    [announcements],
  )

  // closures / works near each station (official + verified or approved community reports)
  const nearbyByStation = useMemo(() => {
    const relevant = (t: ZoneType) => t === 'road-closure' || t === 'construction'
    const items = [
      ...zones
        .filter((z) => relevant(z.type))
        .map((z) => ({
          id: z.id,
          name: z.name,
          type: z.type,
          lat: z.lat,
          lng: z.lng,
          alt: z.alternativeRoute ?? undefined,
          community: false,
        })),
      ...reports
        .filter((r) => relevant(r.type) && ['verified', 'approved'].includes(reportStatus(r)))
        .map((r) => ({
          id: r.id,
          name: r.roadName,
          type: r.type,
          lat: r.lat,
          lng: r.lng,
          alt: r.alternativeRoute,
          community: true,
        })),
    ]
    return new Map(
      stations.map((s) => [s.id, items.filter((i) => distM(s, i) <= STATION_NEARBY_M) as Nearby[]]),
    )
  }, [zones, reports, stations])

  return (
    <MapContainer
      center={MAP_CENTER}
      zoom={MAP_ZOOM}
      scrollWheelZoom
      className="size-full"
      aria-label="Interactive map of sample construction locations along the Mutiara Line"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Polyline
        positions={SAMPLE_ALIGNMENT}
        pathOptions={{ color: '#1e3a6e', weight: 4, opacity: 0.55, dashArray: '8 8' }}
      />

      {route?.segments.map((s, i) => (
        <Polyline key={i} positions={s.coords} pathOptions={SEGMENT_STYLE[s.mode]} />
      ))}

      {/* LRT stations */}
      {stations.map((s) => (
        <CircleMarker
          key={s.id}
          center={[s.lat, s.lng]}
          radius={8}
          pathOptions={STATION_PATH[s.status]}
          ref={(m) => {
            markerRefs.current[s.id] = m as unknown as OpenableLayer | null
          }}
          eventHandlers={{ click: () => onSelect(s.id) }}
        >
          <MapInfo canHover={canHover} offsetY={-8}>
            <StationInfo station={s} nearby={nearbyByStation.get(s.id) ?? []} />
          </MapInfo>
        </CircleMarker>
      ))}

      {origin && route && (
        <Marker position={[origin.lat, origin.lng]} icon={makePin('#16a34a', origin.label)} title={origin.label} />
      )}
      {target && <Marker position={[target.lat, target.lng]} icon={makePin('#2563eb', target.label)} title={target.label} />}
      {pickedPoint && <Marker position={[pickedPoint.lat, pickedPoint.lng]} icon={makePin('#f59e0b', 'Report location')} />}

      {/* Community reports */}
      {reports.map((r) => (
        <Marker
          key={r.id}
          position={[r.lat, r.lng]}
          icon={makeReportIcon(r, r.id === selectedId, affectedSet.has(r.id))}
          riseOnHover
          ref={(m) => {
            markerRefs.current[r.id] = m as unknown as OpenableLayer | null
          }}
          eventHandlers={{
            click: () => {
              onSelect(r.id)
              if (canHover) onOpenReport(r.id) // mouse: jump to the card below to read and vote
            },
          }}
        >
          <MapInfo canHover={canHover}>
            <ReportSummary report={r} onOpen={canHover ? undefined : () => onOpenReport(r.id)} />
          </MapInfo>
        </Marker>
      ))}

      {/* Official zones */}
      {zones.map((z) => {
        const related = z.announcementIds.map((id) => announcementById.get(id)).filter(Boolean) as Announcement[]
        return (
          <Marker
            key={z.id}
            position={[z.lat, z.lng]}
            icon={makeIcon(z, z.id === selectedId, affectedSet.has(z.id))}
            riseOnHover
            ref={(m) => {
              markerRefs.current[z.id] = m as unknown as OpenableLayer | null
            }}
            eventHandlers={{ click: () => onSelect(z.id) }}
          >
            <MapInfo canHover={canHover}>
              <ZoneInfo zone={z} related={related} interactive={!canHover} />
            </MapInfo>
          </Marker>
        )
      })}

      <ClickPicker active={pickMode} onPick={onPick} />
      <Controller focus={focus} resetKey={resetKey} target={target} route={route} />
    </MapContainer>
  )
}