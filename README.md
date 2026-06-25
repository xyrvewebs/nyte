# NYTE — Phase 0: Foundations

Premium-lifestyle membership + concierge platform. This is the Phase 0 scaffold: auth, roles,
core data model, RLS, and a Stripe Billing + Connect sandbox — running entirely against local
Supabase and Stripe test mode. No gifting, concierge, bookings, NYTECoin, or crypto yet (see
`docs` / the PRD for the full roadmap).

## Prerequisites

- Node 20+, pnpm 9+
- [Docker](https://www.docker.com/) (for local Supabase)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)
- A free Stripe account (test mode only — no business verification needed)
- Expo Go app or an iOS/Android simulator, for the mobile app

## First-time setup

```bash
pnpm install

# 1. Start local Supabase (Postgres, Auth, Realtime, Studio, Edge Functions)
supabase start
# Note the API URL, anon key, and service_role key it prints.

# 2. Apply migrations + seed tier_entitlements
supabase db reset

# 3. Configure env files
cp .env.example .env                                       # add STRIPE_SECRET_KEY (sk_test_...)
cp apps/web/.env.local.example apps/web/.env.local          # add NEXT_PUBLIC_SUPABASE_ANON_KEY
cp apps/mobile/.env.example apps/mobile/.env                # add EXPO_PUBLIC_SUPABASE_ANON_KEY
cp supabase/functions/.env.example supabase/functions/.env  # add SUPABASE_ANON_KEY + SUPABASE_SERVICE_ROLE_KEY
cp supabase/.env.example supabase/.env                      # add AUTH_GOOGLE_CLIENT_ID + AUTH_GOOGLE_SECRET

# 4. Log into Stripe test mode and create the 4 tier Products/Prices
stripe login
pnpm stripe:setup
# This writes STRIPE_PRICE_* vars into supabase/functions/.env automatically.

# 5. In a separate terminal, forward Stripe webhooks to your local Edge Function
stripe listen --forward-to http://localhost:54321/functions/v1/stripe-webhook
# Copy the printed whsec_... into supabase/functions/.env as STRIPE_WEBHOOK_SECRET

# 6. Serve Edge Functions (if `supabase start` isn't already serving them)
supabase functions serve
```

## Running the apps

```bash
pnpm dev
```

This runs `next dev` (web, on http://localhost:3000) and `expo start` (mobile) in parallel via
Turborepo. Open the web app in a browser, and open the mobile app in Expo Go / a simulator.

## Verifying Phase 0 end-to-end

1. `select count(*) from public.tier_entitlements;` via `supabase db` or Studio → expect 20.
2. Sign up via email magic link at `/sign-up` (or phone OTP at `/login` → `/verify`, or the mobile
   login screen). In local dev, magic-link emails land in Inbucket
   (`http://localhost:54324` by default) and OTP codes appear in the Supabase Auth logs / Studio —
   neither sends anything real.
3. Confirm a row landed in `auth.users`, a mirrored row in `public.users`, and a `member` row in
   `public.user_roles` (the `handle_new_auth_user` trigger does this automatically, regardless of
   which auth method was used).
4. Visit `/account` directly while signed out — `middleware.ts` should redirect you to `/sign-in`
   with `?next=/account`; signing in should land you back on `/account`.
5. On the member account page (`/account`), click a tier/interval to subscribe — this calls
   `create-checkout-session` and redirects to Stripe's hosted test checkout.
6. Complete checkout with test card `4242 4242 4242 4242`, any future expiry, any CVC.
7. Watch the `stripe listen` terminal — it should show the webhook firing. Confirm
   `public.subscriptions` has a new row with `status = 'active'` and the right tier, and
   `public.users.current_tier` is updated.
8. `select * from public.tier_entitlements where tier = '<your tier>';` → 5 rows.
9. Cancel the subscription from the Stripe test dashboard and confirm `subscriptions.status`
   flips to `canceled` via the webhook.

## What's not built yet

Gifting (create/fund/redeem), concierge requests, bookings, NYTECoin ledger, crypto on/off-ramp,
real vendor self-serve onboarding, CI/CD, and any production deploy — all later phases. See the
plan file for the full Phase 0 scope and the PRD for the complete roadmap.

## Repo layout

```
apps/web/      Next.js — marketing, member dashboard, vendor dashboard, admin console
apps/mobile/   Expo (expo-router) — phone OTP auth, member home screen
packages/shared/          Role/Tier enums, zod schemas, Supabase DB types
packages/supabase-client/ Typed Supabase client factory shared by web + mobile
packages/config/          Shared eslint/tsconfig/tailwind presets
supabase/      Migrations, seed data, and Edge Functions (webhook, checkout, Connect stub)
scripts/       One-off setup scripts (Stripe Billing Products/Prices)
```
