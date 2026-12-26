import { useEffect, useRef, useState, useCallback } from 'react'
import { supabase } from './supabase'
import { listProfiles } from './api'
import type { Profile } from './types'

/**
 * Calls `onChange` whenever the table changes (realtime).
 * Example filter: `trip_id=eq.<uuid>`
 */
export function useRealtime(table: string, filter: string | undefined, onChange: () => void) {
  const cb = useRef(onChange)
  useEffect(() => {
    cb.current = onChange
  }, [onChange])

  useEffect(() => {
    const channel = supabase
      .channel(`${table}-${filter ?? 'all'}-${crypto.randomUUID()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) },
        () => cb.current(),
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table, filter])
}

/** Loads all profiles so we can show who added / checked / edited items. */
export function useProfiles() {
  const [profiles, setProfiles] = useState<Record<string, Profile>>({})

  const reload = useCallback(async () => {
    try {
      const list = await listProfiles()
      setProfiles(Object.fromEntries(list.map((p) => [p.id, p])))
    } catch {
      // Profiles are display-only; ignore errors
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  return { profiles, reload }
}
