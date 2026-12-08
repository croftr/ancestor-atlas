# User accounts (optional)

Optional accounts on top of the free, login-free atlas. Designed so visitors who never sign in see the exact same app
they do today (apart from a quiet **Sign in** button at the foot of the rail once configured), while signed-in users
can later unlock favourites, news alerts and other perks.

## Decisions

- **Static atlas, relational user data:** `public/data/*` and the S3 media/news bucket stay static. Postgres stores
  only per-user records referencing stable atlas IDs (`entity.id`, `tour.id`, `story.id`, `NewsTopic`).
- **Signed-in only extras:** Favourites and subscriptions appear only when signed in; no localStorage-to-cloud sync
  complexity and no extra clutter for casual visitors.
- **Supabase (Postgres + Auth with PKCE) in `eu-west-1` (West EU, Ireland):** Runs on AWS alongside the `eu-west-2` S3
  bucket, managed via the Supabase dashboard (or provisioned through the Vercel Marketplace).
- **Safe fallback when unconfigured:** When `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are unset (local dev without
  secrets, tests, CI, or before launch), auth stays disabled and the rail button does not render.

## Architecture

- **Schema (`supabase/schema.sql`):**
  - `profiles`: one row per user, auto-created by a trigger on `auth.users`, holding `unsubscribe_token` for one-click
    email opt-out and `settings` (`jsonb`) for synced globe/display preferences.
  - `favourites`: `(user_id, item_type, item_id)` where `item_type` is `'entity' | 'tour' | 'news'`.
  - `news_subscriptions`: per-user `topics` (matching `NEWS_TOPICS` in `src/news/types.ts`), `entity_ids`,
    `include_favourites`, and `cadence` (`'daily' | 'weekly' | 'off'`).
  - `tour_progress`: `(user_id, tour_id, stop_index, completed)` for resuming guided tours and marking watched ones.
  - `sent_notifications`: `(user_id, story_id)` deduplication log for the nightly news job; restricted to the
    server-side service role (`anon` and `authenticated` have all privileges revoked).
  - Row-Level Security is enabled on every table, and every table uses `ON DELETE CASCADE` against `auth.users(id)`.
- **Browser client (`src/auth/`):**
  - `supabase.ts`: `@supabase/supabase-js` configured with `flowType: "pkce"` and `detectSessionInUrl: false`.
  - `callback.ts` + `store.ts`: exchanges `?code=...` once on startup (safe under React StrictMode), strips auth query
    params with `history.replaceState` without disturbing `#/...` hash routes, and restores the hash route saved before
    redirect.
  - `AccountPanel.tsx`: magic-link email sign-in (plus optional Google OAuth), sign-out, and two-step self-service
    account deletion.
- **Account deletion (`api/delete-account.ts`):**
  - Vercel serverless function (`POST /api/delete-account`) that verifies the caller's Supabase JWT and deletes their
    `auth.users` row via the service-role key, cascading through all user tables.

## One-time Supabase setup

1. **Create a project** at `supabase.com` (or via the Vercel Marketplace) in **West EU (`eu-west-1` or `eu-west-2`)**.
2. **Apply the schema:** open the Supabase **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. **Configure Auth URLs** (*Authentication → URL Configuration*):
   - **Site URL:** your production URL (e.g. `https://ancestoratlas.org`).
   - **Redirect URLs:** add both `http://localhost:5173/` and your production URL (e.g. `https://ancestoratlas.org/`).
   - Magic link email sign-in is enabled by default under *Authentication → Providers → Email*.
4. **Optional Google OAuth:** enable Google under *Authentication → Providers → Google* with your Google Cloud OAuth
   client ID/secret, then set `VITE_AUTH_GOOGLE=true`.
5. **Custom SMTP (before inviting real users):** Supabase's built-in mailer is strictly rate-limited (a few emails per
   hour). Configure custom SMTP under *Project Settings → Authentication → SMTP Settings* using **Resend** or
   **Amazon SES** (`eu-west-2`).

## Environment variables

### Local (`.env.local`, gitignored)

```bash
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-anon-key>
# Optional: only needed to test POST /api/delete-account locally (e.g. via `vercel dev`)
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
# Optional: show "Continue with Google" once Google OAuth is enabled in Supabase
# VITE_AUTH_GOOGLE=true
```

### Vercel project settings

Set the same variables in Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only — never prefix with `VITE_`)
- `RESEND_API_KEY` (server-side only — Sending-access key scoped to `ancestoratlas.org`, used by `api/news-update.ts`
  for news alert emails)
- `ADMIN_EMAILS` (server-side only — comma-separated allow-list of admin emails for `GET /api/admin-stats`, never
  exposed in client JS)
- `VITE_AUTH_GOOGLE=true` (optional)

## Next steps (when ready)

- **Favourites:** add a save toggle on entity cards, detail pages, tours and news stories (rendered only when
  `useAuthStore(s => s.status === "signed_in")`), backed by `public.favourites`.
- **News alerts:** add a subscription panel on `#/news` backed by `public.news_subscriptions`, plus a notification step
  after `api/news-update.ts` using Resend or Amazon SES and logging to `public.sent_notifications`.
- **Keeping free tier awake:** Supabase pauses free-tier projects after 7 days of zero DB traffic; once the nightly
  news job queries `news_subscriptions` at 03:00 daily, the project stays active automatically.
