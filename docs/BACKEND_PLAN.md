# Amaira Handcraft Creation — backend plan

## Source of truth

- `CLAUDE.md` supplies business context, design decisions and rules.
- `design-prototype/Main.dc.html` (especially its bottom `<script>`) is the functional spec for cart, coupon, delivery, checkout, tracking, cancellation, wishlist, custom requests and owner screens.
- No later copy of the original brief exists in the repository; section I remains the last one available.

## Data model (Prisma / PostgreSQL)

- **Identity:** `User`, `Session`, `OtpCode`, `Address`. Phone/email are unique but nullable; admin uses email + bcrypt password hash. Session and OTP secrets are stored only as hashes.
- **Catalogue:** `Category`, `Product`, `ProductImage`, `ProductVariant`, `ProductEvent`. Stock is per variant. Products hold paise prices, tags, flags, prep time and ordering. Events power popularity and analytics.
- **Cart:** `Cart` (userId XOR guest `cartToken`), `CartItem`, `WishlistItem`. Guest carts/wishlists merge on login.
- **Commerce:** `Coupon`, `CouponUsage`, `StoreSettings` (single row), `Order`, `OrderItem`, `OrderStatusHistory`, `Payment`, `WebhookEvent`. Money fields are integer paise. Orders snapshot customer, address, item names/variant names/prices and totals. Order numbers are generated from a DB sequence-like counter to avoid collisions. Webhook event IDs are unique for idempotency.
- **Requests/content:** `CustomRequest`, `CustomRequestImage`, `Review`.
- All models get `createdAt`/`updatedAt` where useful, indexes on lookup/filter columns and explicit `onDelete` rules. Cascade for owned children, Restrict/SetNull where history must survive.

Enums cover roles, order/custom-request statuses, payment method/status, delivery method, coupon type and event type.

## Server layout

```text
app/api/**                 Route Handlers (thin: validate + delegate)
src/server/env.ts          Zod env validation
src/server/http/           JSON errors, pagination, route wrapper, cookies
src/server/services/       pricing, coupons, stock, orders, payments, catalogue, etc.
src/server/auth/           OTP providers, session helper, requireUser/requireAdmin
src/server/rate-limit/     interface + in-memory dev implementation
prisma/schema.prisma       data model
prisma/migrations/         SQL migration
prisma/seed.ts             demo seed data
```

Business rules live in services so they can be unit tested. Every admin route calls `requireAdmin()`; customer routes call `requireUser()` or verify guest order number + phone.

## Endpoints

- Public catalogue: `GET /api/categories`, `GET /api/products`, `GET /api/products/[slug]`, `GET /api/home`.
- Auth: `POST /api/auth/otp/send`, `POST /api/auth/otp/verify`, `POST /api/auth/admin/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Account: `GET/PATCH /api/me/profile`, `GET/POST/PATCH/DELETE /api/me/addresses`, `GET /api/me/orders`, `GET /api/me/orders/[orderNumber]`, `GET/POST/DELETE /api/me/wishlist`, `POST /api/me/wishlist/merge`.
- Cart: `GET /api/cart`, `POST /api/cart/items`, `PATCH/DELETE /api/cart/items/[id]`, `POST/DELETE /api/cart/coupon`, `POST /api/cart/quote`.
- Checkout/payments: `POST /api/checkout`, `POST /api/payments/razorpay/verify`, `POST /api/payments/razorpay/webhook`, `POST /api/cron/release-unpaid`.
- Tracking: `GET /api/orders/track` (ETag support), `POST /api/orders/[orderNumber]/cancel-request`.
- Custom requests and uploads: `POST /api/custom-requests`, `POST /api/uploads/sign`.
- Admin: categories, products/images/variants, orders (status, COD paid, cancel approve/decline, refund), custom requests, coupons, reviews, settings, analytics, customers — all under `/api/admin/**`.

Lists accept `?page=&limit=`. Errors use `{ error: { code, message } }`.

## Flow summary

1. Prices, discounts, delivery fees and totals are always recalculated server-side from variant IDs and quantities; client-submitted amounts are ignored.
2. Cart quote clamps quantities to stock and returns the clamped lines.
3. Checkout runs in one transaction: revalidate stock/coupon, decrement stock, snapshot order items, write status history.
4. Razorpay creates an order for the server total after the DB transaction; callback HMAC and webhook signatures are verified. Duplicate webhook events are ignored via a unique event ID.
5. Cancellation restores stock; paid Razorpay orders become refund-pending with an admin refund action. Unpaid Razorpay orders are auto-cancelled by the cron endpoint.
6. Delivery rules: Porter only for configured PIN prefixes; standard free above configured subtotal threshold.
7. OTP send/verify, admin login, checkout, custom requests and uploads are rate limited behind a swappable interface.

## Phases

1. Setup and data: Next.js, TypeScript strict, ESLint/Prettier, Prisma schema + migration, Docker Postgres, env validation, error helpers, demo seed.
2. Catalogue endpoints, filters/sort/search, one VIEW event per visitor per product.
3. Auth: console + MSG91 OTP providers, DB sessions/cookies, admin login, route guards.
4. Cart/wishlist/coupons/pricing/quote and guest merge.
5. Checkout, stock transactions, COD, Razorpay order + verification, webhook, cron, tracking ETag, cancellation.
6. Custom requests and signed Cloudinary uploads.
7. Owner dashboard APIs: catalogue management, orders, refunds, coupons, reviews, settings, customers, analytics.
8. Hardening, unit/integration tests, README + Vercel/Supabase/Neon/Razorpay webhook/cron setup.

Each phase ends with typecheck, lint, tests, a commit, and a short hand-off summary.
