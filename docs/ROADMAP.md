# Launch roadmap

Track progress from "backend done" to "launch-ready". Tick each slice only after it is
committed and typecheck, lint, test and format checks pass.

## Phase 0 â€” Cleanup

- [x] 0.1 Remove the stray nested empty `.git` in `amaira-handcrafted-creations/`
- [x] 0.2 Add `.github/workflows/ci.yml` (install, prisma generate, typecheck, lint, test, format:check)
- [x] 0.3 Fix view analytics dedupe to per visitor per day, with test
- [x] 0.4 Add Cloudinary `remotePatterns` to `next.config.ts`
- [x] 0.5 Document a local production build via `.env.production.local.example`

## Phase 1 â€” Storefront

- [x] 1.1 Foundation: tokens, `next/font`, `(store)` layout, header, mobile drawer, footer, UI primitives, typed API helper, `/dev/ui`
- [x] 1.2 Home page (all prototype sections from home API)
- [x] 1.3 Shop/listing: category, search, sort, price, pagination, URL-synced state
- [x] 1.4 Product detail: gallery, variants, stock, cart/wishlist, related, reviews
- [x] 1.5 Cart and wishlist
- [x] 1.6 OTP sign-in with guest cart/wishlist merge
- [x] 1.7 Checkout: address, delivery, coupon, summary, Razorpay + COD
- [x] 1.8 Order confirmation + track order
- [x] 1.9 My account: profile, addresses CRUD, orders + detail, cancellation request
- [x] 1.10 Custom gift request with signed uploads + confirmation
- [ ] 1.10b Remove hardcoded delivery text from cart and checkout. Show delivery fee, free-delivery threshold and serviceable pincodes from StoreSettings via the API, matching what the server actually charges.
- [x] 1.10c Remove hardcoded HAPPY10 from the home page. Show owner-chosen featured coupon from settings (hidden if missing/inactive/expired).
- [x] 1.11 Static pages and header/footer contact, founder story and policies read from StoreSettings (placeholder text if empty); pages moved into `(store)`, `/refund-policy` added.
- [x] 1.11a Admin Settings lets owner edit delivery, featured coupon, contact, story, policies.
- [ ] 1.12 404/500 pages, SEO metadata, Open Graph images; sitemap/robots exist.

## Phase 2 â€” Owner dashboard (`/admin`)

- [x] 2.1 Admin login + protected layout (sidebar, mobile)
- [x] 2.2 Overview/analytics (today/7d/30d orders+revenue, pending, new custom requests, low stock, top products)
- [x] 2.3 Orders list (filters/search) + detail actions
- [x] 2.4 Products (CRUD, images, variants, stock) + categories CRUD
- [x] 2.5 Custom requests list + detail
- [x] 2.6 Coupons, reviews, customers, settings

## Phase 3 â€” Backend refinements

- [x] 3.1 Razorpay refunds API + refund webhooks + tests
- [x] 3.2 Upstash Redis rate limiting behind existing interface
- [x] 3.3 Notification service (SMS MSG91 + console) on order/status/quote, tests
- [x] 3.4 Customer review submission (verified purchasers, moderation) + UI

## Phase 4 â€” Quality

- [ ] 4.1 Playwright E2E: customer journey and admin status change *(deferred)*
- [ ] 4.2 Final pass + README update
- [ ] 4.3 `docs/LAUNCH_CHECKLIST.md`

## Decisions log

- Branch: `build/full-ui`. Commit after each slice.
- Styling: CSS Modules + global design tokens (no Tailwind dependency added).
- Dynamic data: client components calling existing `/api/**` routes through a typed helper.
  Server components are used for layout, static content and SEO metadata only.
- `/dev/ui` is a non-production showcase page.

