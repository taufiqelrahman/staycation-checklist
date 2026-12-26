import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

/** False when .env.local is not filled in; main.tsx then shows the setup screen. */
export const isSupabaseConfigured = Boolean(url && anonKey)

// Placeholder values keep the module loadable so the setup screen can render.
// Google sign-in is optional; guests use the app without a session.
export const supabase = createClient(url || 'https://placeholder.supabase.co', anonKey || 'placeholder', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
