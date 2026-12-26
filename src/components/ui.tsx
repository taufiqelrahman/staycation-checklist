import { formatDateTime } from '../lib/format'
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

/** Small attribution line such as: "Added by Budi · Dec 26, 2026, 10:30 PM" */
export function Byline({ verb, name, at }: { verb: TKey; name: string | null; at: string }) {
  const { t, lang } = useT()
  return (
    <span className="byline">
      {t(verb)} {name || t('common.guest')} · {formatDateTime(at, localeOf(lang))}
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
