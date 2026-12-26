import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useT } from '../lib/i18n'
import { Loading } from './ui'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const { t } = useT()
  if (loading) return <Loading text={t('common.checking')} />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}
