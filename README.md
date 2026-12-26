# Staycation Checklist

A shared packing and to-do checklist for trips you take again and again (family trips, mudik, weekend getaways). Build a checklist once, then start a new trip from it whenever you need to. Everyone with the link can see who added, edited, or checked each item.

- **Shared by link.** Every checklist gets a unique share code and URL, like a shared poll.
- **Reusable.** Start a new trip from a checklist; the trip gets its own fresh checkboxes.
- **Attribution.** Each item shows who added, edited, and checked it, and when.
- **Guest mode or Google.** Use the app as a guest with just a name, or sign in with Google to keep a list of your own checklists on every device.
- **English and Bahasa Indonesia** with a language switcher.
- **Installable PWA** (add to home screen on phones and desktops).
- **Free stack:** React on Vercel, data on Supabase.

## Tech stack

| Layer      | Tool                                                  |
| ---------- | ----------------------------------------------------- |
| UI         | React 19, TypeScript, Vite 8                          |
| Routing    | React Router 7                                        |
| Data       | Supabase (Postgres, RPC functions, Row Level Security) |
| Auth       | Supabase Auth with Google (optional)                  |
| Hosting    | Vercel (static site with SPA rewrites)                |
| Offline    | Hand-written service worker and web app manifest      |

## How it works

### Checklists and trips

- A **checklist** is the template: a title and a list of items.
- A **trip** is a copy of a checklist, started for a specific journey. Trips have their own checkboxes, so you can reuse the same list every time without resetting it by hand.
- Checking an item on a trip records who checked it and when. "Clear checks" resets the trip. "Start again from checklist" creates a new trip from the template.

### Sharing and access

- Creating a checklist generates a 12-character hex **share code**. The checklist lives at `/c/<code>`, and each trip lives at `/t/<id>`.
- Anyone with the link can view, edit, and delete the checklist. This is intentional, since the link is the share mechanism.
- Names on items are self-declared. Guests type a name, and Google users get their Google name by default. Nothing is verified.
- Database tables are not readable or writable directly. The browser only calls Postgres functions (RPC), and Row Level Security is enabled with no policies, so the public anon key cannot read or write tables directly.

### Guest mode and Google

- **Guest mode** (default): no account needed. Your name is stored in the browser. Checklists you open or create are remembered on that device under "Opened on this device".
- **Google sign-in** (optional): checklists you create while signed in are linked to your account (`owner_id`). They appear under "Your checklists" on every device where you sign in. Guests can still use all features.

### Live updates

The app polls the server every 5 seconds while the tab is visible. It pauses while the tab is hidden. Inputs you are typing in are not overwritten by polling.

### Language

The UI is available in English and Bahasa Indonesia. Use the switcher in the header. Your choice is saved in `localStorage` under `staycation-lang`. All text lives in `src/lib/i18n.ts`. TypeScript checks that both dictionaries have the same keys.

### PWA

- `public/manifest.webmanifest` describes the app for installation.
- `public/sw.js` caches the app shell and `/assets/` (cache-first) and uses network-first for page navigation. Cross-origin requests (Supabase) are never intercepted.
- The service worker is registered in production builds only (`src/lib/pwa.ts`).

## Project structure

```
supabase/schema.sql          Database tables, RLS, and RPC functions
src/
  lib/
    api.ts                   All data access (calls RPC functions)
    auth-context.ts          Auth context type, useAuth(), Google display name
    supabase.ts              Supabase client
    identity.ts              Guest name and "opened on this device" list (localStorage)
    i18n.ts                  EN/ID dictionaries and translation hook
    hooks.ts                 usePolling (5s, visibility-aware)
    types.ts                 Shared TypeScript types
    format.ts                Date formatting per locale
    pwa.ts                   Service worker registration
  components/
    AuthProvider.tsx         Session handling and Google sign-in/out
    Layout.tsx               Header: brand, language, name, sign-in/out
    LanguageProvider.tsx     Language context
    LanguageSwitcher.tsx     EN / ID toggle
    SetupScreen.tsx          Shown when Supabase env vars are missing
    ui.tsx                   Loading, errors, byline, progress bar
  pages/
    HomePage.tsx             Create or open a checklist, your checklists
    ChecklistPage.tsx        /c/:code  checklist items, share link, trips
    TripPage.tsx             /t/:id    trip checkboxes and attribution
public/
  manifest.webmanifest, sw.js, icons
```

## Local development

### Prerequisites

- Node.js 26 (see `.nvmrc`). With nvm: `nvm install && nvm use`
- A free Supabase project

### 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `supabase/schema.sql`, and run it.
   - **Warning:** the script drops tables and functions from earlier versions of this app. Do not run it on a project with data you want to keep from an older version.
3. Copy the project URL and the **anon public** key from **Project Settings → API**.

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-public-key>
```

Never put the `service_role` key in this app. Only the anon key belongs in the browser. `.env.local` is git-ignored.

### 3. Run it

```bash
npm install
npm run dev
```

Open the URL Vite prints (for example `http://localhost:5173`).

### Other scripts

```bash
npm run build                          # type-check and production build to dist/
npx tsc -p tsconfig.app.json --noEmit  # type-check only
npm run preview                        # serve the production build locally
```

## Setting up Google sign-in (optional)

Guest mode works without this section. Follow these steps only if you want Google sign-in.

1. **Google Cloud Console:** create an OAuth client ID of type **Web application**. Under **Authorized redirect URIs**, add:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
   Copy the **Client ID** and **Client secret**.
2. **Supabase:** go to **Authentication → Sign In / Providers → Google**. Enable it and paste the Client ID and Client secret. Without this step you get `provider is not enabled`.
3. **Supabase URL configuration:** go to **Authentication → URL Configuration** and set:
   - **Site URL:** your production URL (for example `https://your-app.vercel.app`)
   - **Redirect URLs:** add `http://localhost:5173`, `http://127.0.0.1:5173`, and your production URL. Add the port you actually use if it differs.

Signing in redirects back to the app's origin. Your Google name is used as your default name if you have not set one.

## Deploying to Vercel

1. Push the repository to GitHub.
2. In Vercel, click **Add New → Project**, import the repository, and keep the defaults (Vite is detected automatically).
3. Under **Environment Variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Deploy.
5. Add the Vercel URL to Supabase **Authentication → URL Configuration** (Site URL and Redirect URLs), as described above.

`vercel.json` rewrites all paths to `index.html`, so deep links such as `/c/<code>` work on refresh.

## Installing as an app (PWA)

- **Android / Chrome / Edge:** open the site, then choose **Install app** from the browser menu.
- **iPhone / iPad (Safari):** tap **Share → Add to Home Screen**.
- **Desktop Chrome / Edge:** use the install icon in the address bar.

The PWA installs in production builds (`npm run build` and `npm run preview`). The service worker is not registered in `npm run dev`.

## Security notes

- Anyone with a checklist link can view, edit, and delete that checklist. The share code is the only access control, so keep links private if the list is sensitive.
- Names are self-declared and not verified. Use them for attribution, not for security decisions.
- The app uses only the Supabase **anon** key, which is public by design. Row Level Security and the RPC functions are what protect the data. Do not weaken them by adding policies that grant table access to `anon` or `authenticated`.
- Google users can list checklists they created (`list_my_checklists()` filters by `auth.uid()`). Guest-created checklists are not linked to any account.
