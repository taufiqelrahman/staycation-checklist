import { useEffect, useRef } from 'react'

/**
 * Calls `callback` every `intervalMs` while the tab is visible, and once when the
 * tab becomes visible again. Used instead of realtime so the database can stay
 * closed to direct access.
 */
export function usePolling(callback: () => void, intervalMs = 5000) {
  const cb = useRef(callback)

  useEffect(() => {
    cb.current = callback
  }, [callback])

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') cb.current()
    }
    const id = window.setInterval(tick, intervalMs)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [intervalMs])
}
