# Craving

Type what you're craving. Craving detects where you are, finds nearby
restaurants that actually serve it, and ranks them by distance and how well
they match — with a live map alongside the list.

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14 (App Router) + React 18 + Tailwind CSS |
| Backend | Next.js API routes (Node.js) |
| Database | PostgreSQL via Prisma ORM |
| Auth | Email/password, bcrypt hashing, JWT in an httpOnly cookie |
| Maps / places | Google Maps JavaScript API + Places API (New) |
| AI matching | Claude (Anthropic API) turns free text like "cheap spicy shawarma" into a structured dish/cuisine/keyword query |

## Temporary OpenStreetMap test version

This copy uses OpenStreetMap tiles and the public Overpass API so the map and
guest restaurant search work locally without Google Maps keys or a database.
Google Maps can be restored when credentials become available. Public Overpass
is suitable for testing, not heavy production traffic.

### Local registration demo

Registration and login work without database setup. Demo users are stored
locally in `data/users.json`; passwords are bcrypt-hashed and are never returned
by the users dashboard. The file is ignored by Git so test accounts are not
published.

To demonstrate the admin dashboard:

1. Run `npm install`, then `npm run dev`.
2. Sign up with `admin@craving.local` and any password of at least 8 characters.
3. After signing in, choose **Users** in the navigation bar.

The local JSON store is intended only for a classroom/local demo. Replace it
with a managed database before deploying for real users.

## 1. Prerequisites

- Node.js 18.17+
- A PostgreSQL database — local, or a free hosted one (Neon, Supabase, Railway all work)
- A Google Cloud project with billing enabled
- An Anthropic API key (optional but recommended — the app falls back to naive keyword parsing without it)

## 2. Get your API keys

**Google Maps / Places**
1. Go to console.cloud.google.com → create/select a project.
2. Enable: **Maps JavaScript API**, **Places API (New)**, **Geocoding API**.
3. Create an API key under *APIs & Services → Credentials*.
4. Create two restricted keys (recommended): one restricted to HTTP referrers
   (your domain) for `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, and one restricted to
   your server's IP for `GOOGLE_MAPS_API_KEY`, both scoped to only the APIs above.

**Anthropic (Claude)**
1. Go to console.anthropic.com → API Keys → create a key.
2. This powers `lib/mealMatch.ts`, which normalizes the user's free-text
   craving before it's matched against restaurant data.

## 3. Install

```bash
git clone <this-repo> craving
cd craving
npm install
```

## 4. Configure environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/craving?schema=public"
JWT_SECRET="$(openssl rand -base64 32)"
JWT_EXPIRES_IN="7d"
GOOGLE_MAPS_API_KEY="..."
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY="..."
ANTHROPIC_API_KEY="..."
ANTHROPIC_MODEL="claude-sonnet-5"
```

## 5. Set up the database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

This creates the `users`, `restaurants`, `menu_items`, `search_history`,
`search_results`, and `saved_searches` tables from `prisma/schema.prisma`.
Optionally inspect the data with:

```bash
npx prisma studio
```

## 6. Run it locally

```bash
npm run dev
```

Visit `http://localhost:3000`. On first load the browser will prompt for
location access — allow it so search results are distance-ranked correctly.
Without it, the search page will still work once you type a query, but you'll
want to grant location for real results.

## 7. How the smart search works

1. User types a craving on the landing page (e.g. "shawarma").
2. Browser geolocation gives lat/lng; `POST /api/search` receives `{ query, latitude, longitude }`.
3. **`lib/mealMatch.ts`** sends the raw query to Claude, which returns a
   structured `{ dish, cuisine, keywords, maxPriceLevel }` object.
4. **`lib/places.ts`** calls Google Places `searchText`/`searchNearby`,
   biased toward the parsed dish, to pull real nearby restaurants.
5. Each candidate is scored 0–1 against the parsed query (name + cuisine tag
   overlap, nudged by rating) and its distance is computed with a Haversine
   formula in `lib/geo.ts`.
6. Restaurants are upserted into the `restaurants` table (so repeat searches
   in the same area are cached), sorted by relevance then distance, and
   returned to the client. Logged-in users get the search saved to
   `search_history` automatically.

## 8. Project structure

```
app/
  page.tsx                landing + hero search + geolocation
  login/page.tsx           login screen
  signup/page.tsx          signup screen
  results/page.tsx         results list + map
  api/
    auth/signup/route.ts
    auth/login/route.ts
    auth/me/route.ts        current user + location update
    search/route.ts         core smart meal search
    search-history/route.ts
components/
  SearchBar.tsx            ticket-styled hero search input
  RestaurantCard.tsx       receipt-styled result card
  MapView.tsx              Google Map with markers
  RadarPing.tsx            loading/locating animation
  Navbar.tsx
lib/
  db.ts                    Prisma client singleton
  auth.ts                  hashing, JWT, cookie helpers
  geo.ts                   distance + ETA math
  places.ts                Google Places API wrapper
  mealMatch.ts             Claude-powered query parsing + scoring
prisma/schema.prisma       full DB schema
```

## 9. Next steps / production notes

- Add rate limiting to `/api/search` (it calls both Anthropic and Places per request).
- Add a background job to refresh `lastEnrichedAt` restaurants periodically instead of re-fetching every search.
- Swap the JWT cookie for a session store (e.g. Redis) if you need instant revocation.
- Add real menu ingestion (partner feeds, scraping, or user-submitted) into `MenuItem` — today relevance is scored from name/cuisine tags only, since Places doesn't expose menus.
