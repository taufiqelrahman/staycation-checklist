import type { Profile } from './types'

/** Best available name for a profile (Google name, then email), or null. */
export function profileLabel(p: Profile | undefined | null): string | null {
  return p?.name || p?.email || null
}

/** First name only, for compact display. */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name
}

export function formatDateTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
