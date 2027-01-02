import { useAuth } from '@/features/auth/AuthContext'
import { useMemo } from 'react'

export type Role = 'guest' | 'user' | 'admin'
export type SessionUser = { id: string; name: string; role: Role }

export const LOGIN_HREF = '/login'

export const GUEST: SessionUser = { id: 'guest', name: 'Guest', role: 'guest' }

// On the map, "admin" means a reviewer: both staff and admin accounts can approve or reject reports.
// Same rule as canReviewReports in features/map/serverData.ts.
export function useSession(): SessionUser {
  const { currentUser } = useAuth()
  const u = currentUser as { id?: string; name?: string; email?: string; role?: string } | null | undefined

  const loggedIn = !!u
  const id = u?.id ?? u?.email ?? 'user'
  const name = u?.name ?? 'User'
  const isReviewer = u?.role === 'admin' || u?.role === 'staff'

  return useMemo<SessionUser>(
    () => (loggedIn ? { id, name, role: isReviewer ? 'admin' : 'user' } : GUEST),
    [loggedIn, id, name, isReviewer],
  )
}