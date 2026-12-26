import { createContext, useContext } from 'react'

export type Lang = 'en' | 'id'
export const LANGS: Lang[] = ['en', 'id']
export const DEFAULT_LANG: Lang = 'en'
const STORAGE_KEY = 'staycation-lang'

const en = {
  // common
  'common.loading': 'Loading...',
  'common.back': '← Back',
  'common.add': 'Add',
  'common.addHint': 'Enter adds. Shift+Enter starts a new line. Paste a list to add one item per line.',
  'common.delete': 'Delete',
  'common.clickToEdit': 'Click to edit',
  'common.deleteItem': 'Delete item',
  'common.progress': '{done}/{total} done',
  'common.guest': 'Guest',
  'common.createdBy': 'Created by',
  'common.addedBy': 'Added by',
  'common.editedBy': 'Edited by',
  'common.checkedBy': 'Checked by',
  'common.copy': 'Copy link',
  'common.copied': 'Copied!',
  'common.goHome': 'Back to home',

  // language switcher
  'lang.label': 'Language',

  // header
  'header.yourName': 'Your name',
  'header.yourNamePlaceholder': 'Your name',

  // google (not available yet)
  'google.signIn': 'Sign in with Google',
  'google.comingSoon': 'Coming soon',
  'auth.signOut': 'Sign out',

  // setup screen
  'setup.title': 'Setup incomplete',
  'setup.body': 'The Supabase environment variables are not set yet.',
  'setup.step1': 'Copy .env.example to .env.local',
  'setup.step2': 'Fill in the values from Supabase: Project Settings → API',
  'setup.step3': 'Restart npm run dev',
  'setup.guide': 'See README.md for the full guide.',

  // home
  'home.intro':
    'Make a checklist and share its link with your group. Anyone with the link can view and edit it. No sign-in needed.',
  'home.createTitle': 'New checklist',
  'home.createPlaceholder': 'e.g. Mudik 2027, Staycation Bandung',
  'home.create': 'Create',
  'home.creating': 'Creating...',
  'home.openTitle': 'Open a checklist',
  'home.openPlaceholder': 'Paste a link or code',
  'home.open': 'Open',
  'home.invalidCode': 'That does not look like a checklist link or code.',
  'home.recentTitle': 'Opened on this device',
  'home.noRecent': 'Nothing yet. Create or open a checklist above.',
  'home.mineTitle': 'Your checklists',
  'home.noMine': 'No checklists in your account yet. Checklists you create while signed in appear here on every device.',

  // checklist page
  'checklist.nameLabel': 'Checklist name',
  'checklist.shareTitle': 'Share this link',
  'checklist.items': 'Items',
  'checklist.noItems': 'No items yet. Add some below.',
  'checklist.addPlaceholder': 'Add an item, e.g. Bring charger',
  'checklist.startTrip': 'Start new trip',
  'checklist.startingTrip': 'Starting...',
  'checklist.tripsTitle': 'Trips from this checklist',
  'checklist.noTrips': 'No trips yet. Start one above.',
  'checklist.delete': 'Delete checklist',
  'checklist.confirmDelete': 'Delete this checklist and all of its items? Trips already started will be kept.',

  // trip page
  'trip.name': 'Trip name',
  'trip.clearChecks': 'Clear checks',
  'trip.startAgain': 'Start again from checklist',
  'trip.checklist': 'Checklist',
  'trip.noItems': 'No items yet.',
  'trip.addPlaceholder': 'Add an item to this trip',
  'trip.delete': 'Delete trip',
  'trip.confirmClear': 'Clear all checkmarks in this trip?',
  'trip.confirmDelete': 'Delete this trip and all of its items?',
  'trip.defaultTitle': 'Trip',
  'trip.backToChecklist': 'Back to checklist',
  'trip.noTrip': 'This trip no longer exists.',

  // errors
  'error.notFound': 'Not found.',
} as const

export type TKey = keyof typeof en

const id: Record<TKey, string> = {
  // common
  'common.loading': 'Memuat...',
  'common.back': '← Kembali',
  'common.add': 'Tambah',
  'common.addHint': 'Enter untuk menambah. Shift+Enter untuk baris baru. Paste daftar untuk menambah satu item per baris.',
  'common.delete': 'Hapus',
  'common.clickToEdit': 'Klik untuk edit',
  'common.deleteItem': 'Hapus item',
  'common.progress': '{done}/{total} selesai',
  'common.guest': 'Tamu',
  'common.createdBy': 'Dibuat oleh',
  'common.addedBy': 'Ditambahkan oleh',
  'common.editedBy': 'Diedit oleh',
  'common.checkedBy': 'Dicentang oleh',
  'common.copy': 'Salin link',
  'common.copied': 'Tersalin!',
  'common.goHome': 'Kembali ke beranda',

  // language switcher
  'lang.label': 'Bahasa',

  // header
  'header.yourName': 'Nama kamu',
  'header.yourNamePlaceholder': 'Nama kamu',

  // google (not available yet)
  'google.signIn': 'Masuk dengan Google',
  'google.comingSoon': 'Segera hadir',
  'auth.signOut': 'Keluar',

  // setup screen
  'setup.title': 'Setup belum lengkap',
  'setup.body': 'Variabel environment Supabase belum diisi.',
  'setup.step1': 'Salin .env.example menjadi .env.local',
  'setup.step2': 'Isi nilainya dari Supabase: Project Settings → API',
  'setup.step3': 'Jalankan ulang npm run dev',
  'setup.guide': 'Panduan lengkap ada di README.md.',

  // home
  'home.intro':
    'Buat checklist lalu bagikan linknya ke rombongan. Siapa pun yang punya link bisa melihat dan mengubahnya. Tanpa perlu login.',
  'home.createTitle': 'Checklist baru',
  'home.createPlaceholder': 'mis. Mudik 2027, Staycation Bandung',
  'home.create': 'Buat',
  'home.creating': 'Membuat...',
  'home.openTitle': 'Buka checklist',
  'home.openPlaceholder': 'Tempel link atau kode',
  'home.open': 'Buka',
  'home.invalidCode': 'Itu bukan link atau kode checklist yang valid.',
  'home.recentTitle': 'Dibuka di perangkat ini',
  'home.noRecent': 'Belum ada. Buat atau buka checklist di atas.',
  'home.mineTitle': 'Checklist kamu',
  'home.noMine': 'Belum ada checklist di akunmu. Checklist yang kamu buat saat login akan muncul di semua perangkat.',

  // checklist page
  'checklist.nameLabel': 'Nama checklist',
  'checklist.shareTitle': 'Bagikan link ini',
  'checklist.items': 'Item',
  'checklist.noItems': 'Belum ada item. Tambahkan di bawah.',
  'checklist.addPlaceholder': 'Tambah item, mis. Bawa charger',
  'checklist.startTrip': 'Mulai perjalanan baru',
  'checklist.startingTrip': 'Memulai...',
  'checklist.tripsTitle': 'Perjalanan dari checklist ini',
  'checklist.noTrips': 'Belum ada perjalanan. Mulai satu di atas.',
  'checklist.delete': 'Hapus checklist',
  'checklist.confirmDelete': 'Hapus checklist ini beserta semua itemnya? Perjalanan yang sudah dimulai tetap disimpan.',

  // trip page
  'trip.name': 'Nama perjalanan',
  'trip.clearChecks': 'Hapus centang',
  'trip.startAgain': 'Mulai lagi dari checklist',
  'trip.checklist': 'Checklist',
  'trip.noItems': 'Belum ada item.',
  'trip.addPlaceholder': 'Tambah item ke perjalanan ini',
  'trip.delete': 'Hapus perjalanan',
  'trip.confirmClear': 'Hapus semua centang di perjalanan ini?',
  'trip.confirmDelete': 'Hapus perjalanan ini beserta semua itemnya?',
  'trip.defaultTitle': 'Perjalanan',
  'trip.backToChecklist': 'Kembali ke checklist',
  'trip.noTrip': 'Perjalanan ini sudah tidak ada.',

  // errors
  'error.notFound': 'Tidak ditemukan.',
}

export const dictionaries: Record<Lang, Record<TKey, string>> = { en, id }

export function getStoredLang(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === 'en' || v === 'id') return v
  } catch {
    // localStorage unavailable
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
