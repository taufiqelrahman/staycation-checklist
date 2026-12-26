import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// PWA support lives in public/manifest.webmanifest + public/sw.js (see src/lib/pwa.ts).
export default defineConfig({
  plugins: [react()],
})
