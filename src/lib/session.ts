import { useAuth } from '@/features/auth/AuthContext'
import { useMemo } from 'react'

export type Role = 'guest' | 'user' | 'admin'
export type SessionUser = { id: string; name: string; role: Role }

export const LOGIN_HREF = '/login'

export const GUEST: SessionUser = { id: 'guest', name: 'Guest', role: 'guest' }

// Roles from your login system that count as "admin" on the map
// (they can approve or reject community reports).
const ADMIN_ROLES = ['admin', 'staff']

export function useSession(): SessionUser {
  const { currentUser } = useAuth()
  const u = currentUser as { id?: string; name?: string; email?: string; role?: string } | null | undefined

  const loggedIn = !!u
  const id = u?.id ?? u?.email ?? 'user'
  const name = u?.name ?? 'User'
  const rawRole = u?.role?.toLowerCase() ?? ''

  return useMemo<SessionUser>(
    () =>
      loggedIn
        ? { id, name, role: ADMIN_ROLES.includes(rawRole) ? 'admin' : 'user' }
        : GUEST,
    [loggedIn, id, name, rawRole],
  )
}