# Home-in

**[home-in-ten.vercel.app](https://home-in-ten.vercel.app)**

Home-in is a full-stack rental discovery platform: browse and filter listings, compare shortlists side by side, message landlords, and ask an AI assistant questions about a property or neighborhood — all wrapped in a dark, glassmorphic UI with English/French support.

It started as a straightforward Next.js + Supabase rental marketplace and has since grown an AI chat assistant, a redesigned UI, i18n, and the testing/CI/auth hardening that a project like this actually needs before it's more than a demo. Some of that hardening (automated tests, CI, server-enforced route protection) was added later in the project's life rather than from day one — noted below rather than glossed over.

## Features

**Buyer intelligence**
- Affordability calculator with EMI, upfront cash and illustrative rental-yield estimates
- Locality asking-price comparison against a benchmark supplied by the user (not a verified market feed)
- Below-market listing signal filter when listing price insight metadata is available

**Search & discovery**
- Filter listings by budget, bedrooms, bathrooms, verification status, and stored price insight
- AI match scoring — every listing gets a live score against your filters, with the reasons behind it
- Save listings and compare up to 3 side by side
- Interactive Mapbox map + nearby amenities (restaurants, gyms, transit, groceries, and 14 other categories) via the Google Places API

**AI rental assistant**
- Floating chat widget powered by Claude (Anthropic API), grounded in the platform's actual live listings
- Replies in whichever language you've selected (English or French)
- Degrades gracefully to a setup notice if `ANTHROPIC_API_KEY` isn't configured, instead of breaking

**Landlord tools**
- Post, edit, and delete listings, with multi-image upload to Supabase Storage
- View and respond to inquiries per listing

**Accounts**
- Sign up / sign in / forgot password via Supabase Auth
- Server-enforced route protection — `/post-listing`, `/edit-listing`, `/my-listings`, and `/inquiries` redirect signed-out users before the page ever renders (see [Architecture notes](#architecture-notes))

**Internationalization**
- Full English/French translation across every page, persisted per-visitor, with a dictionary-parity test so the two languages can't silently drift apart

## Tech stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, TypeScript, Tailwind CSS v4, Framer Motion |
| Backend | Supabase (Postgres, Auth, Storage) via `@supabase/ssr` (cookie-based sessions) |
| AI | Anthropic Claude (`@anthropic-ai/sdk`), streamed responses |
| Maps & places | Mapbox GL JS, Google Places API |
| Testing | Vitest, React Testing Library |
| CI | GitHub Actions (lint → typecheck → test → build, on every push/PR to `main`) |

## Architecture notes

A few decisions worth knowing about if you're reading the code:

- **Auth uses real Supabase sessions, not a mock.** The client is `@supabase/ssr`'s cookie-based client rather than the plain `@supabase/supabase-js` client, specifically so the session is readable server-side.
- **Route protection happens in `proxy.ts`, not `middleware.ts`.** Next.js 16 renamed the middleware convention to "Proxy" — the file still runs before the route renders, but the export and filename changed. `lib/supabase-middleware.ts` holds the actual session-check logic; `proxy.ts` just wires it to the protected route matcher.
- **`data/mockListings.ts` is a deliberate fallback, not leftover scaffolding.** `/saved`, `/compare`, and individual listing pages merge live Supabase listings with the 3 sample listings so the app still has something to show if Supabase isn't configured yet.
- **The Google Places route caches responses in-memory** (1-hour TTL, keyed by rounded lat/lng) — it fires ~18 parallel category lookups per listing view, so repeat views of the same area don't re-hit the API.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

### Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_MAPBOX_TOKEN=
GOOGLE_PLACES_API_KEY=
ANTHROPIC_API_KEY=
```

| Variable | Required for | Get it from |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Auth, listings, storage | [supabase.com](https://supabase.com) → your project → Settings → API |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Map + address autocomplete | [account.mapbox.com](https://account.mapbox.com) → Tokens |
| `GOOGLE_PLACES_API_KEY` | Nearby amenities | [console.cloud.google.com](https://console.cloud.google.com) → enable Places API (New) + Geocoding API |
| `ANTHROPIC_API_KEY` | AI chat assistant | [console.anthropic.com](https://console.anthropic.com) |

The app boots and runs without any of these set — Supabase-backed pages show empty states, the map shows a placeholder, and the chat widget explains it isn't configured yet. Nothing crashes.

Note there's no committed database schema/migrations — the `listings` and `inquiries` tables need to exist in your Supabase project already. If you're starting fresh, you'll need to create them yourself (see the shapes expected in `types/supabase.ts`, which is generated from a live schema via `supabase gen types typescript`).

### Testing

```bash
npm run test    # vitest
npm run lint    # eslint
npx tsc --noEmit
```

## Project structure

```text
app/                    # Next.js App Router — one folder per route
  api/                  # chat, geocode, and places route handlers
components/
  context/               # Auth, saved/compare listings, language — React Context providers
  chat/                  # AI assistant widget
  listings/, map/, filters/, modals/, layout/, ui/
data/mockListings.ts    # fallback sample listings (see Architecture notes)
lib/
  i18n/translations.ts  # EN/FR dictionary
  supabase.ts           # browser client (cookie-based)
  supabase-middleware.ts # session check used by proxy.ts
  supabase-listings.ts  # all Supabase queries for listings/inquiries
proxy.ts                # route protection (Next 16's renamed middleware)
types/supabase.ts       # generated from the live DB schema
```

## Known gaps

Being upfront about what's not done, rather than a generic roadmap list:

- No Supabase RLS policies or migrations are committed — the schema lives only in the live project
- No end-to-end tests (Vitest covers unit-level logic; nothing drives the app in a real browser yet)
- Listing photos use `<img>`, not `next/image` — fine at current scale, worth revisiting if traffic grows
- AI-generated listing descriptions, saved-search alerts, and real-time landlord messaging are natural next features but aren't built

## Author

Mani Shankar
