import { MAP_CENTER } from '@/lib/sample-data'
import type { SessionUser } from '@/lib/session'
import type { ZoneType } from '@/lib/types'
import { useSyncExternalStore } from 'react'

export type Impact = 'full' | 'partial' | 'unknown'
export type Vote = 'confirm' | 'dispute'
export type ReportStatus = 'pending' | 'verified' | 'disputed' | 'approved' | 'rejected'

export type AdminReview = {
  decision: 'approved' | 'rejected'
  remark: string
  by: string
  at: string
}

export type Report = {
  id: string
  type: ZoneType
  roadName: string
  area: string
  lat: number
  lng: number
  impact: Impact
  description: string // the user remark
  observedOn: string
  expectedEnd?: string
  alternativeRoute?: string
  photo?: string
  authorId: string
  authorName: string
  createdAt: string
  votes: Record<string, Vote> // userId -> vote
  adminReview?: AdminReview // the admin remark
}

export type NewReport = Pick<
  Report,
  'type' | 'roadName' | 'area' | 'lat' | 'lng' | 'impact' | 'description' | 'observedOn' | 'expectedEnd' | 'alternativeRoute' | 'photo'
>

// Confirmations needed before a report counts as verified.
// Set to 3 while demoing, 10 for the real rule.
export const VERIFY_THRESHOLD = 10

export function tally(r: Report) {
  const v = Object.values(r.votes)
  return {
    confirm: v.filter((x) => x === 'confirm').length,
    dispute: v.filter((x) => x === 'dispute').length,
  }
}

export function reportStatus(r: Report): ReportStatus {
  if (r.adminReview) return r.adminReview.decision
  const { confirm, dispute } = tally(r)
  if (confirm >= VERIFY_THRESHOLD && confirm > dispute) return 'verified'
  if (dispute >= VERIFY_THRESHOLD && dispute > confirm) return 'disputed'
  return 'pending'
}

export function canSee(r: Report, role: 'guest' | 'user' | 'admin') {
  const s = reportStatus(r)
  if (role === 'admin') return true
  if (s === 'rejected') return false
  if (role === 'user') return true
  return s === 'approved' // guests: only reports an admin has approved
}

// ---- sample data (fixed dates so server and client render the same) ----
const [clat, clng] = MAP_CENTER as [number, number]

let reports: Report[] = [
  {
    id: 'rep-seed-1',
    type: 'road-closure',
    roadName: 'Lorong Contoh 2 (sample)',
    area: 'Sample area',
    lat: clat + 0.004,
    lng: clng + 0.003,
    impact: 'full',
    description: 'Road blocked with barriers. Cars are turned back at the junction.',
    observedOn: '2026-10-28',
    alternativeRoute: 'Use Jalan Contoh instead',
    authorId: 'u-demo-2',
    authorName: 'Demo user 2',
    createdAt: '2026-10-28T09:30:00Z',
    votes: { v1: 'confirm', v2: 'confirm', v3: 'confirm' },
    adminReview: {
      decision: 'approved',
      remark: 'Confirmed with the contractor. Reopens mid-December.',
      by: 'Admin',
      at: '2026-10-29T02:00:00Z',
    },
  },
  {
    id: 'rep-seed-2',
    type: 'construction',
    roadName: 'Jalan Contoh 5 (sample)',
    area: 'Sample area',
    lat: clat - 0.003,
    lng: clng + 0.005,
    impact: 'partial',
    description: 'One lane closed because of piling works. Traffic is slow in the evening.',
    observedOn: '2026-11-01',
    authorId: 'u-demo-2',
    authorName: 'Demo user 2',
    createdAt: '2026-11-01T11:00:00Z',
    votes: { v1: 'confirm' },
  },
]

const listeners = new Set<() => void>()
function emit() {
  listeners.forEach((l) => l())
}
function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

export function useReports() {
  return useSyncExternalStore(subscribe, () => reports, () => reports)
}

// ---- actions (role checks here are for the demo; enforce them again on your server) ----
export function addReport(user: SessionUser, input: NewReport): Report | null {
  if (user.role === 'guest') return null
  const report: Report = {
    ...input,
    id: `rep-${Date.now().toString(36)}`,
    authorId: user.id,
    authorName: user.name,
    createdAt: new Date().toISOString(),
    votes: {},
  }
  reports = [report, ...reports]
  emit()
  return report
}

export function castVote(user: SessionUser, id: string, vote: Vote): boolean {
  if (user.role !== 'user') return false
  let ok = false
  reports = reports.map((r) => {
    if (r.id !== id || r.authorId === user.id || r.adminReview) return r
    ok = true
    const votes = { ...r.votes }
    if (votes[user.id] === vote) delete votes[user.id]
    else votes[user.id] = vote
    return { ...r, votes }
  })
  if (ok) emit()
  return ok
}

export function reviewReport(
  user: SessionUser,
  id: string,
  review: { decision: 'approved' | 'rejected'; remark: string } | null,
): boolean {
  if (user.role !== 'admin') return false
  reports = reports.map((r) =>
    r.id !== id
      ? r
      : {
          ...r,
          adminReview: review
            ? { ...review, by: user.name, at: new Date().toISOString() }
            : undefined,
        },
  )
  emit()
  return true
}