/** Registers the service worker (public/sw.js) so the app can be installed and work offline for its shell. */
export function registerServiceWorker() {
  if (!import.meta.env.PROD) return // keep dev server free of caching surprises
  if (!('serviceWorker' in navigator)) return

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.error('Service worker registration failed:', err)
    })
  })
}
