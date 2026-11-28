# Craving

A location-based restaurant finder. Type what you are craving and Craving finds
nearby restaurants, scores their relevance, and displays them on a live map.

## Stack

| Layer | Choice |
|---|---|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS |
| Authentication | Supabase Auth with email confirmation and password resets |
| Database | Supabase Postgres with Row Level Security |
| Map | Leaflet with OpenStreetMap tiles |
| Restaurant source | OpenStreetMap Overpass API (temporary MVP source) |
| Optional AI parsing | Anthropic API with local keyword fallback |

## Local setup

Requirements: Node.js 18.17 or newer and a configured Supabase project.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with the values shown under Supabase **Connect → Framework →
Next.js**:

```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="your-publishable-key"
```

Then visit `http://localhost:3000`.

## Authentication features

- Account registration with email confirmation
- Secure Supabase sessions refreshed through middleware
- Login and logout
- Forgot-password and reset-password flows
- Automatic profile creation
- Protected admin users dashboard
- Row Level Security for profiles and search history

Run [`supabase/schema.sql`](supabase/schema.sql) once in the Supabase SQL Editor
to create the required tables, trigger, and security policies.

To make an existing registered account an administrator, run this in the
Supabase SQL Editor after replacing the email:

```sql
update public.profiles
set role = 'admin'
where email = 'your-email@example.com';
```

## Deployment

Import the GitHub repository into Vercel, add the two Supabase environment
variables, and deploy. In Supabase Auth URL Configuration, set the Vercel
production URL as the Site URL and add its `/auth/callback` URL to Redirect URLs.

## Production note

The public OpenStreetMap tile and Overpass endpoints are suitable for
development and a small MVP, not guaranteed high-volume production traffic.
Before a larger launch, use a hosted map/places provider or Google Maps when
credentials become available.

## Repository overview

Location-based restaurant discovery.

**Topics:** `nextjs` · `typescript` · `supabase` · `leaflet` · `openstreetmap`

## Project visual

![Illustrative project preview](https://raw.githubusercontent.com/Artificial-Intelligence-CS3081/AI/main/CS3081/Portfolio/assets/project-images/craving.png)

*Portfolio illustration, not a verified screenshot of the running application.*

