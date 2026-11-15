import type { Zone } from '@/types'

export type { Zone, Announcement } from '@/types'
export type ZoneType = Zone['type']

export const ZONE_TYPES: ZoneType[] = ['construction', 'road-closure', 'pedestrian', 'business']