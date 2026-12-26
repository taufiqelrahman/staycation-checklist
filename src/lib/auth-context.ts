import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export interface AuthState {
  session: Session | null
  user: User | null
  /** true until the first session check has finished */
  loading: boolean
  signInWithGoogle: () => Promise<void>
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

/** The name Google gives us (or the email as a fallback). */
export function googleName(user: User | null): string | null {
  const meta = user?.user_metadata as Record<string, unknown> | undefined
  const name = (meta?.full_name ?? meta?.name) as string | undefined
  return name?.trim() || user?.email || null
}
