import type { ZoneType } from '@/lib/types'
import { Ban, Construction, Footprints, Store, type LucideIcon } from 'lucide-react'

export const ZONE_META: Record<ZoneType, { label: string; color: string; icon: LucideIcon }> = {
  construction: { label: 'Construction', color: '#d97706', icon: Construction },
  'road-closure': { label: 'Road closure', color: '#dc2626', icon: Ban },
  pedestrian: { label: 'Pedestrian access', color: '#2563eb', icon: Footprints },
  business: { label: 'Business access', color: '#16a34a', icon: Store },
}