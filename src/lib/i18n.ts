import { createContext, useContext } from 'react'

export type Lang = 'en' | 'id'
export const LANGS: Lang[] = ['en', 'id']
export const DEFAULT_LANG: Lang = 'en'
const STORAGE_KEY = 'staycation-lang'

const en = {
  // common
  'common.loading': 'Loading...',
  'common.back': '← Back',
  'common.signOut': 'Sign out',
  'common.someone': 'Someone',
  'common.member': 'Member',
  'common.add': 'Add',
  'common.clickToEdit': 'Click to edit',
  'common.deleteItem': 'Delete item',
  'common.checking': 'Checking sign-in...',
  'common.progress': '{done}/{total} done',
  'common.createdBy': 'Created by',
  'common.addedBy': 'Added by',
  'common.editedBy': 'Edited by',
  'common.checkedBy': 'Checked by',

  // language switcher
  'lang.label': 'Language',

  // login
  'login.title': 'Staycation Checklist',
  'login.tagline': 'Shared checklists for trips, mudik, and getaways. Sign in with your Google account.',
  'login.signIn': 'Sign in with Google',
  'login.redirecting': 'Redirecting...',

  // setup screen
  'setup.title': 'Setup incomplete',
  'setup.body': 'The Supabase environment variables are not set yet.',
  'setup.step1': 'Copy .env.example to .env.local',
  'setup.step2': 'Fill in the values from Supabase: Project Settings → API',
  'setup.step3': 'Restart npm run dev',
  'setup.guide': 'See README.md for the full guide.',

  // home
  'home.startTitle': 'Start a trip',
  'home.startHint': 'Pick a template to create a new checklist. All of its items are copied automatically.',
  'home.noTemplates': 'No templates yet. Create your first one below.',
  'home.edit': 'Edit',
  'home.start': 'Start',
  'home.creating': 'Creating...',
  'home.newTemplatePlaceholder': 'New template, e.g. Mudik / Getaway',
  'home.createTemplate': 'Create template',
  'home.tripsTitle': 'Trips',
  'home.noTrips': 'No trips yet. Start one from a template above.',

  // template page
  'template.name': 'Template name',
  'template.items': 'Checklist items',
  'template.noItems': 'No items yet. Add some below.',
  'template.addPlaceholder': 'Add an item, e.g. Bring charger',
  'template.delete': 'Delete template',
  'template.confirmDelete':
    'Delete this template and all of its items? Trips already created from it will be kept.',

  // trip page
  'trip.name': 'Trip name',
  'trip.clearChecks': 'Clear checks',
  'trip.startAgain': 'Start again from template',
  'trip.checklist': 'Checklist',
  'trip.noItems': 'No items yet.',
  'trip.addPlaceholder': 'Add an item to this trip',
  'trip.delete': 'Delete trip',
  'trip.confirmClear': 'Clear all checkmarks in this trip?',
  'trip.confirmDelete': 'Delete this trip and all of its items?',
  'trip.defaultTitle': 'Trip',
} as const

export type TKey = keyof typeof en

const id: Record<TKey, string> = {
  // common
  'common.loading': 'Memuat...',
  'common.back': '← Kembali',
  'common.signOut': 'Keluar',
  'common.someone': 'Seseorang',
  'common.member': 'Anggota',
  'common.add': 'Tambah',
  'common.clickToEdit': 'Klik untuk edit',
  'common.deleteItem': 'Hapus item',
  'common.checking': 'Memeriksa login...',
  'common.progress': '{done}/{total} selesai',
  'common.createdBy': 'Dibuat oleh',
  'common.addedBy': 'Ditambahkan oleh',
  'common.editedBy': 'Diedit oleh',
  'common.checkedBy': 'Dicentang oleh',

  // language switcher
  'lang.label': 'Bahasa',

  // login
  'login.title': 'Staycation Checklist',
  'login.tagline': 'Checklist bersama untuk mudik, staycation, dan jalan-jalan. Masuk dengan akun Google.',
  'login.signIn': 'Masuk dengan Google',
  'login.redirecting': 'Mengarahkan...',

  // setup screen
  'setup.title': 'Setup belum lengkap',
  'setup.body': 'Variabel environment Supabase belum diisi.',
  'setup.step1': 'Salin .env.example menjadi .env.local',
  'setup.step2': 'Isi nilainya dari Supabase: Project Settings → API',
  'setup.step3': 'Jalankan ulang npm run dev',
  'setup.guide': 'Panduan lengkap ada di README.md.',

  // home
  'home.startTitle': 'Mulai perjalanan',
  'home.startHint': 'Pilih template untuk membuat checklist baru. Semua itemnya otomatis disalin.',
  'home.noTemplates': 'Belum ada template. Buat yang pertama di bawah.',
  'home.edit': 'Edit',
  'home.start': 'Mulai',
  'home.creating': 'Membuat...',
  'home.newTemplatePlaceholder': 'Template baru, mis. Mudik / Staycation',
  'home.createTemplate': 'Buat template',
  'home.tripsTitle': 'Perjalanan',
  'home.noTrips': 'Belum ada perjalanan. Mulai satu dari template di atas.',

  // template page
  'template.name': 'Nama template',
  'template.items': 'Item checklist',
  'template.noItems': 'Belum ada item. Tambahkan di bawah.',
  'template.addPlaceholder': 'Tambah item, mis. Bawa charger',
  'template.delete': 'Hapus template',
  'template.confirmDelete':
    'Hapus template ini beserta semua itemnya? Perjalanan yang sudah dibuat dari template ini tetap disimpan.',

  // trip page
  'trip.name': 'Nama perjalanan',
  'trip.clearChecks': 'Hapus centang',
  'trip.startAgain': 'Mulai lagi dari template',
  'trip.checklist': 'Checklist',
  'trip.noItems': 'Belum ada item.',
  'trip.addPlaceholder': 'Tambah item ke perjalanan ini',
  'trip.delete': 'Hapus perjalanan',
  'trip.confirmClear': 'Hapus semua centang di perjalanan ini?',
  'trip.confirmDelete': 'Hapus perjalanan ini beserta semua itemnya?',
  'trip.defaultTitle': 'Perjalanan',
}

export const dictionaries: Record<Lang, Record<TKey, string>> = { en, id }

export function getStoredLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'en' || v === 'id') return v
  } catch {
    // localStorage unavailable (private mode, etc.)
  }
  return DEFAULT_LANG
}

export function storeLang(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // ignore
  }
}

/** BCP 47 locale used for Intl date formatting. */
export function localeOf(lang: Lang): string {
  return lang === 'id' ? 'id-ID' : 'en-US'
}

export function translate(lang: Lang, key: TKey, vars?: Record<string, string | number>): string {
  let s: string = dictionaries[lang][key] ?? en[key]
  if (vars) {
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v))
  }
  return s
}

export interface I18nState {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: TKey, vars?: Record<string, string | number>) => string
}

export const I18nContext = createContext<I18nState | null>(null)

export function useT(): I18nState {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useT must be used inside LanguageProvider')
  return ctx
}
