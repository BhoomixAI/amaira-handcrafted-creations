# Launch roadmap

Track progress from "backend done" to "launch-ready". Tick each slice only after it is
committed and typecheck, lint, test and format checks pass.

## Phase 0 — Cleanup

- [x] 0.1 Remove the stray nested empty `.git` in `amaira-handcrafted-creations/`
- [x] 0.2 Add `.github/workflows/ci.yml` (install, prisma generate, typecheck, lint, test, format:check)
- [ ] 0.3 Fix view analytics dedupe to per visitor per day, with test
- [ ] 0.4 Add Cloudinary `remotePatterns` to `next.config.ts`
- [ ] 0.5 Document a local production build via `.env.production.local.example`

## Phase 1 — Storefront

- [ ] 1.1 Foundation: tokens, `next/font`, `(store)` layout, header, mobile drawer, footer, UI primitives, typed API helper, `/dev/ui`
- [ ] 1.2 Home page (all prototype sections from home API)
- [ ] 1.3 Shop/listing: category, search, sort, price, pagination, URL-synced state
- [ ] 1.4 Product detail: gallery, variants, stock, cart/wishlist, related, reviews
- [ ] 1.5 Cart and wishlist
- [ ] 1.6 OTP sign-in with guest cart/wishlist merge
- [ ] 1.7 Checkout: address, delivery, coupon, summary, Razorpay + COD
- [ ] 1.8 Order confirmation + track order
- [ ] 1.9 My account: profile, addresses CRUD, orders + detail, cancellation request
- [ ] 1.10 Custom gift request with signed uploads + confirmation
- [ ] 1.11 Static pages, 404/500, SEO metadata, sitemap, robots, Open Graph

## Phase 2 — Owner dashboard (`/admin`)

- [ ] 2.1 Admin login + protected layout (sidebar, mobile)
- [ ] 2.2 Overview/analytics
- [ ] 2.3 Orders list (filters/search) + detail actions
- [ ] 2.4 Products (CRUD, images, variants, stock) + categories CRUD
- [ ] 2.5 Custom requests list + detail
- [ ] 2.6 Coupons, reviews, customers, settings

## Phase 3 — Backend refinements

- [ ] 3.1 Razorpay refunds API + refund webhooks + tests
- [ ] 3.2 Upstash Redis rate limiting behind existing interface
- [ ] 3.3 Notification service (SMS MSG91 + console) on order/status/quote, tests
- [ ] 3.4 Customer review submission (verified purchasers, moderation) + UI

## Phase 4 — Quality

- [ ] 4.1 Playwright E2E: customer journey and admin status change
- [ ] 4.2 Final pass + README update
- [ ] 4.3 `docs/LAUNCH_CHECKLIST.md`

## Decisions log

- Branch: `build/full-ui`. Commit after each slice.
- Styling: CSS Modules + global design tokens (no Tailwind dependency added).
- Dynamic data: client components calling existing `/api/**` routes through a typed helper.
  Server components are used for layout, static content and SEO metadata only.
- `/dev/ui` is a non-production showcase page.
