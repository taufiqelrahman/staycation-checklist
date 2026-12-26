# 🧳 Staycation Checklist

A web app for trip checklists (mudik, staycations, getaways) that you share with the people you travel with.

- **Templates**: create a reusable list once, e.g. "Mudik" or "Getaway".
- **Start a trip**: one click copies a template into a new checklist you can tick off. Start the same template again on your next trip.
- **Multi-user**: everyone signed in with Google sees and edits the same data, in real time.
- **Activity trail**: every item records who added, edited, and checked it, and when.
- **Bilingual UI**: switch between **English** and **Bahasa Indonesia** from the header (or the login screen).
- **PWA**: installable on your phone's home screen or desktop, and it runs like an app.

Everything runs on **free tiers**: Supabase (Postgres database + Google login) and Vercel (hosting).

---

## Table of contents

1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [How it works](#how-it-works)
4. [Project structure](#project-structure)
5. [Prerequisites](#prerequisites)
6. [Local setup](#local-setup)
7. [Supabase setup](#supabase-setup)
8. [Google login setup](#google-login-setup)
9. [Running the app](#running-the-app)
10. [Language switcher (i18n)](#language-switcher-i18n)
11. [Deploying to Vercel](#deploying-to-vercel)
12. [Installing as a PWA](#installing-as-a-pwa)
13. [npm scripts](#npm-scripts)
14. [Data model](#data-model)
15. [Security & access](#security--access)
16. [Free-tier limits](#free-tier-limits)
17. [Troubleshooting](#troubleshooting)
18. [Next steps](#next-steps)

---

## Features

| Feature | Description |
| --- | --- |
| Google sign-in | Only the Google accounts you allow can sign in. Sign-in is handled by Supabase Auth. |
| Templates | Create, rename, edit, and delete checklist templates and their items. |
| Trips | Starting a template copies all of its items into a new trip. Old trips are kept as history. |
| Shared checkmarks | Checking an item records who checked it and when, shown under the item. |
| Attribution | Items show "Added by", "Edited by", and "Checked by" with the person's first name and timestamp. |
| Clear checks | Uncheck everything in a trip in one click so it can be reused. |
| Start again | Start a fresh trip from the template a trip came from. |
| Realtime | Changes appear on other devices without refreshing. |
| Progress | Each trip shows a progress bar (done / total). |
| Bilingual UI | English and Bahasa Indonesia, switchable at any time. The choice is remembered. |
| PWA | Installable to the home screen; the app shell is cached so the app opens offline. |

## Tech stack

| Part | Choice |
| --- | --- |
| UI | React 19 + TypeScript |
| Build tool | Vite 8 |
| Routing | React Router 7 |
| Database & auth | Supabase (Postgres, Row Level Security, Realtime, Google OAuth) |
| Translations | Small built-in dictionary + React context (no extra library) |
| PWA | Web app manifest + a small hand-written service worker (`public/sw.js`) |
| Hosting | Vercel (Hobby / free tier) |

There is no custom backend server. The browser talks to Supabase directly through `supabase-js`, and Row Level Security in the database enforces who can read and write what.

## How it works

```
┌────────────────┐   Sign in with Google   ┌────────────────────┐
│    Browser     │ ──────────────────────► │   Supabase Auth    │
│  (React PWA)   │ ◄──── session ───────── │  (Google OAuth)    │
│                │                         └────────────────────┘
│                │   queries / inserts     ┌────────────────────┐
│                │ ──────────────────────► │ Supabase Postgres  │
│                │ ◄──── realtime ──────── │ RLS + triggers     │
└────────────────┘                         └────────────────────┘
        ▲
        │ static files (HTML / JS / CSS / PWA assets)
┌────────────────┐
│     Vercel     │
└────────────────┘
```

Typical flow:

1. Sign in with Google.
2. Create a **template** (e.g. "Mudik") and add its items.
3. When you leave, press **Start** on the template. All items are copied into a new **trip**.
4. Check items off as you go. Each check is attributed to the person who did it.
5. Next time, press **Start** again (or **Start again from template** inside a trip) for a fresh checklist. Past trips stay in the list.

## Project structure

```
staycation-checklist/
├── public/
│   ├── manifest.webmanifest   # PWA manifest (name, icons, colors)
│   ├── sw.js                  # service worker (caches the app shell)
│   └── *.png, favicon.svg     # app icons
├── supabase/
│   └── schema.sql             # full database schema: tables, triggers, RLS, start_trip()
├── src/
│   ├── components/
│   │   ├── AuthProvider.tsx   # keeps the Supabase session in React state
│   │   ├── LanguageProvider.tsx  # language state (EN / ID) + t() helper
│   │   ├── LanguageSwitcher.tsx  # EN | ID toggle
│   │   ├── Layout.tsx         # header, language switcher, sign-out
│   │   ├── RequireAuth.tsx    # protects routes that need login
│   │   ├── SetupScreen.tsx    # shown when .env.local is missing
│   │   └── ui.tsx             # Byline, ProgressBar, Avatar, Loading, ErrorMsg
│   ├── lib/
│   │   ├── api.ts             # all Supabase queries in one place
│   │   ├── auth.ts            # auth context type + useAuth()
│   │   ├── format.ts          # date and name formatting
│   │   ├── hooks.ts           # useRealtime() and useProfiles()
│   │   ├── i18n.ts            # translation dictionaries (en, id) + useT()
│   │   ├── pwa.ts             # registers the service worker in production
│   │   ├── supabase.ts        # Supabase client
│   │   └── types.ts           # TypeScript types for table rows
│   ├── pages/
│   │   ├── LoginPage.tsx      # sign-in screen
│   │   ├── HomePage.tsx       # templates + trips list
│   │   ├── TemplatePage.tsx   # edit a template and its items
│   │   └── TripPage.tsx       # trip checklist (check, add, edit, reset)
│   ├── App.tsx                # routes
│   ├── index.css              # styles
│   └── main.tsx               # entry point and providers
├── .env.example               # environment variable template
├── .nvmrc                     # pinned Node.js version (26.15.1)
├── vercel.json                # SPA rewrite so deep links work on Vercel
├── vite.config.ts             # Vite configuration
└── package.json
```

## Prerequisites

- **Node.js** installed through **nvm** (Node Version Manager). The version is pinned in `.nvmrc`.
- A **Google account** for signing in.
- A free **Supabase** account: https://supabase.com
- A free **Vercel** account (optional, for deployment): https://vercel.com
- A **GitHub** or **Origin** repository (optional, to connect to Vercel).

### Install nvm and Node.js

macOS / Linux:

```bash
# install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash

# restart your terminal, then from the project folder:
nvm install        # reads .nvmrc
nvm use            # switches to the version in .nvmrc
node -v            # should print v26.15.1
```

Windows: use [nvm-windows](https://github.com/coreybutler/nvm-windows), then run `nvm install 26.15.1` and `nvm use 26.15.1`.

## Local setup

```bash
cd staycation-checklist
nvm use
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
```

Then edit `.env.local` with the values from your Supabase project (see the next sections):

```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

> `.env.local` is listed in `.gitignore`, so it is never committed. The `anon` key is designed to be used in browsers. Your data is protected by Row Level Security, not by keeping this key secret. **Never** put the `service_role` key in this project.

## Supabase setup

### 1. Create a project

1. Go to [supabase.com](https://supabase.com) and click **New project**.
2. Choose a name, set a database password (save it somewhere safe), and pick the region closest to you (e.g. Singapore).
3. Wait about 2 minutes until the project is ready.

### 2. Run the database schema

1. Open **SQL Editor → New query**.
2. Paste the entire contents of `supabase/schema.sql` and click **Run**.
3. This creates:
   - Tables: `profiles`, `checklists`, `checklist_items`, `trips`, `trip_items`
   - Triggers: automatic profile creation on sign-in, and "who changed what" tracking
   - The `start_trip(checklist_id, title)` function, which copies a template into a new trip
   - Row Level Security policies and Realtime publication settings

The script is safe to re-run (it uses `if not exists` and `drop ... if exists`).

### 3. Copy the API credentials

Go to **Project Settings → API**:

- **Project URL** → `VITE_SUPABASE_URL`
- **anon / public key** → `VITE_SUPABASE_ANON_KEY`

## Google login setup

You configure two places: **Google Cloud** (to create an OAuth client) and **Supabase** (to connect it).

### A. Google Cloud Console

1. Go to [console.cloud.google.com](https://console.cloud.google.com) and create a new project (e.g. `staycation-checklist`).
2. **APIs & Services → OAuth consent screen**
   - User type: **External**
   - Fill in the app name, support email, and developer contact email.
   - While the status is *Testing*, add the Google accounts that should be able to sign in under **Test users**.
   - Optional: click **Publish app** so any Google account can sign in.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**
   - Application type: **Web application**
   - **Authorized redirect URIs**: add the Supabase callback URL in this format:
     ```
     https://<project-ref>.supabase.co/auth/v1/callback
     ```
     (Supabase shows the exact URL on its Google provider page, in step B.)
4. Save the **Client ID** and **Client secret**.

### B. Supabase

1. **Authentication → Providers → Google**: enable it.
2. Paste the **Client ID** and **Client secret** from step A.
3. **Authentication → URL Configuration**:
   - **Site URL**: your production URL, e.g. `https://staycation-checklist.vercel.app`
   - **Redirect URLs**: add every origin the app runs on:
     ```
     http://localhost:5173
     https://staycation-checklist.vercel.app
     ```
     The app sends users back to `window.location.origin`, so that origin **must** be in this list, otherwise sign-in fails.

## Running the app

```bash
npm run dev
```

Open http://localhost:5173. If `.env.local` is missing or empty, a **"Setup incomplete"** screen appears with the steps to fix it.

To test the production build and the PWA behaviour locally:

```bash
npm run build
npm run preview        # open http://localhost:4173
```

## Language switcher (i18n)

The app ships with **English** (default) and **Bahasa Indonesia**.

- Use the **EN / ID** toggle in the header (or on the login screen) to switch.
- Your choice is saved in `localStorage` under the key `staycation-lang`, so it is remembered on that device.
- Dates and times are formatted with the matching locale (`en-US` or `id-ID`).
- The `<html lang>` attribute is updated automatically.

### Adding or changing text

All UI text lives in one file, `src/lib/i18n.ts`:

```ts
const en = {
  'home.startTitle': 'Start a trip',
  // ...
}

const id: Record<TKey, string> = {
  'home.startTitle': 'Mulai perjalanan',
  // ...
}
```

- The `id` dictionary is typed as `Record<TKey, string>`, so **TypeScript fails the build if a key is missing** from Indonesian.
- In components, call `const { t } = useT()` and use `t('home.startTitle')`.
- Placeholders use curly braces: `t('common.progress', { done: 2, total: 5 })` → `2/5 done`.

To add a third language, add its code to the `Lang` type, `LANGS`, and a new dictionary.

## Deploying to Vercel

### Option 1: Vercel dashboard (easiest)

1. Push this project to GitHub or Origin.
2. Go to [vercel.com/new](https://vercel.com/new) and **Import** the repository.
3. Check the settings (Vercel usually detects these automatically):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Node.js Version**: 26.x (or follow `.nvmrc`)
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**.
6. Copy the production URL (e.g. `https://staycation-checklist.vercel.app`), then **go back to Supabase** and add it to *Site URL* and *Redirect URLs* (see [Google login setup](#google-login-setup)).

### Option 2: Vercel CLI

```bash
npm i -g vercel
vercel login
vercel              # first time: follow the prompts
vercel --prod       # production deploy
```

Set the environment variables with `vercel env add` or in the dashboard.

### About SPA routing

`vercel.json` rewrites every path to `index.html`, so refreshing on a URL like `/trips/<id>` does not return a 404.

## Installing as a PWA

- **Android (Chrome / Edge)**: open the site, then open the ⋮ menu and choose **Install app** or **Add to Home screen**.
- **iPhone / iPad (Safari)**: open the site, tap **Share → Add to Home Screen**. It opens without the browser address bar.
- **Desktop (Chrome / Edge)**: click the install icon in the address bar, or use ⋮ → **Install Staycation Checklist**.

How the PWA works:

- `public/manifest.webmanifest` describes the app (name, icons, colors, standalone display).
- `public/sw.js` caches the app shell (HTML, hashed JS/CSS, icons). Page loads try the network first and fall back to the cache, so the app still opens when offline.
- Supabase and Google requests are cross-origin and are **never** cached. Checklist data always comes from the server, so you need a connection to read or change it.
- The service worker is registered only in production builds (`src/lib/pwa.ts`).
- When you deploy a new version, bump `CACHE_NAME` in `public/sw.js` if you change its caching rules. Otherwise the new build is picked up on the next visit after the old cache is replaced.

To verify: run `npm run build && npm run preview`, open DevTools → Application → Manifest and Service Workers.

## npm scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run oxlint |

## Data model

| Table | Contents | Notes |
| --- | --- | --- |
| `profiles` | id, email, name, avatar | Created automatically from Google data on sign-in |
| `checklists` | Templates (e.g. "Mudik") | `created_by`, `updated_by`, `updated_at` |
| `checklist_items` | Items inside a template | Tracks who added and edited each item |
| `trips` | One trip created by "Start" | `checklist_id` points to the source template (set to `null` if that template is deleted) |
| `trip_items` | A copy of each item for a trip | Stores `is_done`, `done_by`, `done_at`, and add/edit attribution |

Behaviour to be aware of:

- Deleting a **template** does **not** delete trips already created from it.
- Deleting a **trip** deletes all of its items.
- Editing a **template** only affects trips started afterwards. Existing trips are independent copies.
- **Clear checks** unticks every item in one trip without deleting the items.

`start_trip()` runs in a single transaction, so a trip and its items are always created together.

## Security & access

- Every table has **Row Level Security** enabled. Only signed-in users (`authenticated` role) can read or write.
- **All signed-in users share the same access.** This is intentional for a family or small group. Anyone who can sign in can edit or delete anyone's data.
- Who can sign in is controlled by Google: while the OAuth consent screen is in *Testing*, only the listed test users can sign in. Once published, any Google account can sign in. For a stricter allowlist, see [Next steps](#next-steps).
- Do not commit `.env.local`, and never use the `service_role` key in the frontend.

## Free-tier limits

- **Supabase Free**: 500 MB database and 1 GB file storage. **Projects are paused after about 1 week without activity.** Open the dashboard and click **Restore** if that happens.
- **Vercel Hobby**: free for personal, non-commercial use. Bandwidth and build limits are more than enough for an app like this.
- Limits and pricing can change. Check each provider's pricing page for current numbers.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| "Setup incomplete" screen | `.env.local` is missing or empty. Fill it in and restart `npm run dev`. On Vercel, set the env vars and **redeploy**. |
| Google sign-in shows `redirect_uri_mismatch` | The redirect URI in Google Cloud must be exactly `https://<project-ref>.supabase.co/auth/v1/callback`. |
| After signing in you land on the wrong page or on localhost | The app's origin is missing from **Supabase → Authentication → URL Configuration → Redirect URLs**. |
| `permission denied` errors or empty lists | The schema was not run, or you are not signed in. Re-run `supabase/schema.sql`. |
| Changes don't appear on another device | Make sure the `alter publication supabase_realtime` statements in the schema ran without errors. Refresh once to confirm. |
| Names show as email addresses | The profile row was not created. Re-run the BACKFILL section at the end of `schema.sql`, or sign out and back in. |
| Refreshing `/trips/...` gives a 404 | Make sure `vercel.json` was deployed. |
| No "Install" option appears | PWA install needs a production build served over HTTPS (or `localhost`). Use `npm run build` + `npm run preview`, or the deployed site. |
| Wrong Node version or `npm install` errors | Run `nvm use` in the project folder and check that `node -v` prints `v26.15.1`. |
| Project won't load at all | The free Supabase project may have been paused for inactivity. Open the dashboard and click **Restore**. |
| Language doesn't change on one device | The choice is stored per browser (`localStorage`). Switch it on that device. |

## Next steps

Ideas that are not implemented yet:

- **Email allowlist**: an `allowed_emails` table plus RLS checks, so only specific accounts can access the data.
- **Roles** (admin / member) and item ownership.
- **Reorder items** with drag and drop.
- **Full offline support**: cache data in IndexedDB and sync when back online.
- **Notifications** when someone else checks or adds an item (Realtime or Web Push).
- **Item categories** (e.g. Documents, Clothes, Electronics).
- **More languages**: add a dictionary in `src/lib/i18n.ts`.
