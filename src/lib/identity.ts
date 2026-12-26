/**
 * Per-device state kept in localStorage: the name shown on check-ins,
 * and the checklists this device has opened (since there is no account).
 */

const NAME_KEY = 'staycation-name'
const RECENT_KEY = 'staycation-recent'
const MAX_RECENT = 30

export interface RecentChecklist {
  code: string
  title: string
  openedAt: string
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // storage unavailable (private mode, etc.)
  }
}

/** Name used for attribution. Falls back to "Guest". */
export function getAuthorName(): string {
  return read(NAME_KEY)?.trim() || 'Guest'
}

/** Raw stored name, for the input field. */
export function getStoredName(): string {
  return read(NAME_KEY) ?? ''
}

export function setAuthorName(name: string) {
  write(NAME_KEY, name.trim().slice(0, 40))
}

export function getRecent(): RecentChecklist[] {
  try {
    const parsed = JSON.parse(read(RECENT_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function rememberChecklist(code: string, title: string) {
  const list = getRecent().filter((r) => r.code !== code)
  list.unshift({ code, title, openedAt: new Date().toISOString() })
  write(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)))
}

export function forgetChecklist(code: string) {
  write(RECENT_KEY, JSON.stringify(getRecent().filter((r) => r.code !== code)))
}

/**
 * Accepts either a bare code ("3fa9c2d1e0ab") or a full link
 * ("https://.../c/3fa9c2d1e0ab") and returns the code, or null.
 */
export function parseChecklistCode(input: string): string | null {
  const value = input.trim()
  const fromUrl = value.match(/\/c\/([A-Za-z0-9_-]+)/)
  if (fromUrl) return fromUrl[1]
  if (/^[A-Za-z0-9_-]{6,64}$/.test(value)) return value
  return null
}
