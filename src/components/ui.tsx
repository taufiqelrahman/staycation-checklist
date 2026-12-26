import type { Profile } from '../lib/types'
import { firstName, formatDateTime, profileLabel } from '../lib/format'
import { localeOf, useT, type TKey } from '../lib/i18n'

export function Loading({ text }: { text?: string }) {
  const { t } = useT()
  return <p className="muted center pad">{text ?? t('common.loading')}</p>
}

export function ErrorMsg({ error }: { error: unknown }) {
  if (!error) return null
  const msg = error instanceof Error ? error.message : String(error)
  return <p className="error">{msg}</p>
}

export function Avatar({ profile, name }: { profile?: Profile | null; name: string }) {
  if (profile?.avatar_url) {
    return <img className="avatar" src={profile.avatar_url} alt={name} referrerPolicy="no-referrer" />
  }
  return <span className="avatar avatar-initial">{name.charAt(0).toUpperCase()}</span>
}

/** Small line such as: "Added by Budi · Dec 26, 2026, 10:30 PM" */
export function Byline({
  verb,
  userId,
  at,
  profiles,
}: {
  verb: TKey
  userId: string | null
  at: string
  profiles: Record<string, Profile>
}) {
  const { t, lang } = useT()
  const name = (userId && profileLabel(profiles[userId])) || t('common.someone')
  return (
    <span className="byline">
      {t(verb)} {firstName(name)} · {formatDateTime(at, localeOf(lang))}
    </span>
  )
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const { t } = useT()
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  return (
    <div className="progress-wrap">
      <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-bar" style={{ width: `${pct}%` }} />
      </div>
      <span className="muted small">{t('common.progress', { done, total })}</span>
    </div>
  )
}
