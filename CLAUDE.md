# NYTE — Night on the Town

Premium-lifestyle membership + concierge **platform**. The **website is the full product** —
every core feature ships there first and runs there. A native app is a planned future channel,
not a place to defer or "ship later" features to — if a feature is core to the membership, it
belongs on the website now.

**Scope note:** web-only for the foreseeable future. `apps/mobile` exists as a frozen Phase 0
stub — do not extend it or plan mobile parity for new features unless explicitly asked.

## What members get

A paid tier bundling: nightlife concierge/VIP access, restaurant reservations, event tickets,
transportation, beauty/barber appointments, partner discounts, and NYTECoin rewards.

**Membership tiers** — each tier inherits everything from the tier below it (Gold has Silver's
benefits + more, etc.). Annual billing = 2 months free vs. paying monthly x12.

| Tier | Monthly | Annual |
|---|---|---|
| Silver | $9.99 | $99 |
| Gold | $24.99 | $249 |
| Platinum | $59.99 | $599 |
| Diamond | $199.99 | $1,999 |

**NYTECoin** is earned-only — no purchase path, ever. Multipliers by tier: Silver 1x, Gold 2x,
Platinum 3x, Diamond 5x. Redeemable for drinks, restaurants, hotels, rideshare credit, event
tickets, flights, and cruises. Source of truth for tier benefits is the `tier_entitlements` table
(`discount_pct`, `nytecoin_multiplier`, `reservation_priority`, `concierge_access`,
`event_eligibility`), seeded in `supabase/seed.sql`.

**Flagship feature — gifted nights (later phase, not yet built):** a group of friends pools money
to fund a "night on the town" for someone else. The recipient redeems it by scanning a QR code at
a participating venue and pays nothing at the point of sale — NYTE settles with the vendor
afterward out of the pooled/escrowed funds. This implies an escrow ledger, a QR/redemption code
model, and a settlement step distinct from a normal Stripe charge — design these as first-class
ledger concepts when the time comes, not as a bolt-on to `subscriptions`.

## Stack

- Next.js App Router + TypeScript, Tailwind CSS
- Supabase: Postgres, Auth (phone OTP + social), Row-Level Security, Realtime, Edge Functions (Deno)
- Stripe Billing (membership subscriptions)
- Stripe Connect (gift-fund escrow + vendor payouts)
- Deploy target: Netlify (web) — `netlify.toml` at repo root, `@netlify/plugin-nextjs` for SSR
- pnpm workspaces + Turborepo monorepo

## Repo layout

```
apps/
  web/                 Next.js app — marketing, member dashboard, vendor, admin (role-gated route groups)
  mobile/              Expo/expo-router — frozen Phase 0 stub, do not extend
packages/
  shared/              @nyte/shared — Tier/Role/Status enums, zod schemas, Supabase Database types
  supabase-client/     @nyte/supabase-client — typed client factory
  config/              @nyte/config — eslint/tsconfig/tailwind presets
supabase/
  migrations/          numbered SQL migrations (0001_, 0002_, ... — never reorder or renumber existing ones)
  functions/           Deno Edge Functions — checkout, webhook, plan changes, billing portal, Connect
  seed.sql             tier_entitlements seed data
scripts/               one-off setup scripts (Stripe Products/Prices)
```

## Money rules (non-negotiable)

- **Clients never write money rows directly.** No table that represents balances, ledger entries,
  escrow, payouts, or redemptions ever gets a client-side INSERT/UPDATE/DELETE RLS policy.
- **Every balance change happens through a `SECURITY DEFINER` Postgres function or the
  service_role key inside an Edge Function** — never a bare client `update`/`insert` against a
  money table, even from a Server Component.
- **Ledgers are append-only and idempotent.** Record events, don't mutate running totals in
  place; derive balances by summing the ledger. Every write that can be retried (webhooks,
  Stripe events, redemption scans) must be safe to receive twice — key on the external event ID
  (e.g. Stripe event/object ID, redemption code) and upsert/no-op on conflict, never double-apply.
- This already governs `subscriptions` (webhook-only writes, keyed on `stripe_sub_id`) and must
  extend the same way to NYTECoin's ledger and the gift-pooling escrow when those are built.

## Conventions

**Money / billing logic lives in Edge Functions, not the Next.js app.** Every mutation (subscribe,
upgrade, downgrade, cancel, and later: earn/redeem NYTECoin, fund/redeem a gift) goes through an
authenticated Deno Edge Function under `supabase/functions/<name>/index.ts`, which calls Stripe
and/or Postgres; Postgres state is only ever written by the relevant webhook or Edge Function
using the service_role key. New Edge Functions should mirror the existing shape: `corsHeaders`
from `_shared/cors.ts`, `getSupabaseForRequest`/`getSupabaseAdmin` from
`_shared/supabaseAdmin.ts`, a local `jsonError` helper, inline-validated request bodies.

**Next.js API routes under `app/api/*/route.ts` are thin proxies** — validate the body with a zod
schema from `@nyte/shared`, check the session, forward the bearer token to the matching Edge
Function at `SUPABASE_FUNCTIONS_URL`, return whatever it returns. Don't put business logic here.

**Route groups gate by role**, not by path: `(marketing)` public (incl. `/sign-in`, `/sign-up`,
`/auth/callback`), `(auth)` phone-OTP login/verify, `(member)` (`/account`), `(vendor)`, `(admin)`
— each protected route group's `layout.tsx` calls `requireRole()` / `requireSession()` from
`apps/web/lib/auth/roles.ts`, and `apps/web/middleware.ts` additionally redirects unauthenticated
requests to `/sign-in` before they reach `/account/*`, `/vendor/*`, `/admin/*`.

**Server Components read data, Client Components handle interactivity.** Dashboard pages fetch via
the server Supabase client (`apps/web/lib/supabase/server.ts`) and pass data down as props to
small `"use client"` components for buttons/forms (see `apps/web/app/(member)/account/*`).

**Shared types/enums/schemas live in `packages/shared/src/`** (`types.ts` for `as const` arrays +
derived types, `schemas.ts` for zod, `database.types.ts` hand-authored to match migrations —
regenerate with `supabase gen types typescript --local` once a real local instance exists). Import
everything via `@nyte/shared`, never reach into another package's `src/`.

**Never use browser `localStorage`.** Session/auth state goes through `@supabase/ssr` cookies only
(`lib/supabase/client.ts` / `server.ts`). If something needs client-side persistence, ask before
reaching for `localStorage`.

**Secrets only via env vars**, never committed. Test-mode-only Stripe keys (`sk_test_...`)
enforced where scripts create them. `.env*` files are gitignored; `.env.example` files document
required vars.

## Brand / design

- Background: near-black, built from layered dark surfaces (not one flat black) — distinct
  elevation between page background, cards, and overlays.
- Accent: metallic gold, `#C9A227`.
- Text: off-white (not pure white) on dark surfaces.
- Display/wordmark: Cinzel (serif).
- Body: Inter (sans).
- Generous spacing, minimal chrome — luxury-minimal, not a busy "SaaS dashboard" feel.
- Tier colors currently in `packages/config/tailwind-preset.js` (`nyte-silver/gold/platinum/diamond`)
  are Phase 0 placeholders — expect a full pass once the brand system above is implemented in Tailwind.

## Local dev

```
pnpm install
supabase start && supabase db reset
pnpm stripe:setup        # writes Stripe Price IDs into supabase/functions/.env
stripe listen --forward-to http://localhost:54321/functions/v1/stripe-webhook
pnpm dev                 # next dev (mobile also starts via turbo, but is not active work)
```

No Docker/Supabase CLI/Stripe CLI in this sandbox — runtime verification (OTP, real checkout,
webhooks) happens on the developer's machine. Static verification here means `pnpm typecheck` /
`pnpm --filter web build`.
