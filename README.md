# Amaira Handcraft Creation

Backend API and owner dashboard for **Amaira Handcraft Creation**, a Delhi-based shop of handmade crafts, cute finds and gifting ([Instagram](https://www.instagram.com/amairahandcraft_creation/)).

## Status

The backend API is complete: catalogue, OTP and admin auth, cart, wishlist, coupons, checkout, Razorpay/COD, tracking, cancellation, custom requests, signed uploads, customer account endpoints, owner dashboard endpoints, analytics and deployment hardening.

The storefront UI is not built yet. Use `design-prototype/` and the [clickable prototype](https://claude.ai/artifact/Aq2HagaxgeDacEd8FyY7C2) as the design and behaviour reference. The `.dc.html` files are Claude design-canvas files and do not run in a normal browser.

All products, prices, orders and customers in the database are **demo data** unless explicitly labelled and verified by the owner.

## Stack

- Next.js 16 App Router, TypeScript strict mode, ESLint and Prettier
- PostgreSQL with Prisma 7 (Neon or Supabase)
- Razorpay for online payments, plus cash on delivery
- Cloudinary for signed image uploads
- Vitest for tests
- Vercel for hosting and cron scheduling

## Local setup

```powershell
npm install
Copy-Item .env.example .env
```

Fill in `.env` with local values, then:

```powershell
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npx prisma db seed --config prisma7.config.ts
npm run dev
```

The app runs on `http://localhost:3000` by default.

## Environment variables

`.env` is gitignored. Never commit real secrets.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon pooled connection string used by the app. |
| `DIRECT_URL` | No | Neon direct connection string (pooler removed); used by Prisma CLI and migrations. |
| `APP_URL` | No | Public app URL; defaults to `http://localhost:3000`. |
| `NODE_ENV` | No | `development`, `test` or `production`. |
| `SESSION_SECRET` | Yes | At least 32 characters. Hashes OTP and session tokens. |
| `ADMIN_EMAIL` | Yes | Owner login email. |
| `ADMIN_PASSWORD` | Yes | Owner login password, at least 12 characters. |
| `CRON_SECRET` | Yes | Bearer token for unpaid-order release cron. |
| `SMS_PROVIDER` | No | `console` for development; `msg91` required in production. |
| `MSG91_AUTH_KEY` | Production | Required when `SMS_PROVIDER=msg91`. |
| `MSG91_TEMPLATE_ID` | Production | Required when `SMS_PROVIDER=msg91`. |
| `MSG91_SENDER_ID` | Production | Required when `SMS_PROVIDER=msg91`. |
| `RAZORPAY_KEY_ID` | Production | Razorpay test key until go-live. |
| `RAZORPAY_KEY_SECRET` | Production | Razorpay test secret until go-live. |
| `RAZORPAY_WEBHOOK_SECRET` | Production | Used to verify webhook signatures. |
| `CLOUDINARY_CLOUD_NAME` | Production | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | Production | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Production | Cloudinary API secret. |

Production startup fails if payment, Cloudinary or MSG91 values are missing, or if `SMS_PROVIDER=console` is used.

## Commands

```powershell
npm run typecheck
npm run lint
npm test
npm run format:check
npm run format
npm run build
```

### Local production build

Production mode requires payment, Cloudinary and MSG91 env values. To verify `npm run build`
without real accounts, use the dummy values in `.env.production.local.example`:

```powershell
Copy-Item .env.production.local.example .env.production.local
npm run build
Remove-Item .env.production.local
```

`.env.production.local` is gitignored. Never deploy it. Real values belong in Vercel.

## API overview

- Public: `/api/home`, `/api/categories`, `/api/products`, `/api/products/[slug]`
- Auth: `/api/auth/otp/send`, `/api/auth/otp/verify`, `/api/auth/admin/login`, `/api/auth/logout`, `/api/auth/me`
- Cart/account: `/api/cart`, `/api/cart/items`, `/api/cart/coupon`, `/api/cart/quote`, `/api/me/wishlist`, `/api/me/profile`, `/api/me/addresses`, `/api/me/orders`
- Checkout/payments: `/api/checkout`, `/api/payments/razorpay/verify`, `/api/payments/razorpay/webhook`, `/api/cron/release-unpaid`
- Tracking/custom requests: `/api/orders/track`, `/api/orders/[orderNumber]/cancel-request`, `/api/custom-requests`
- Uploads: `/api/uploads/sign`
- Owner dashboard: `/api/admin/**`

Every `/api/admin/**` route calls `requireAdmin()` through `withAdmin()`. Customer account routes call `requireUser()` and never return another customer's resources.

## Money, pricing and status rules

- All money is stored as integer paise.
- Prices, discounts, delivery charges and totals are recalculated server-side at checkout.
- Order statuses: `Order Placed`, `Order Confirmed`, `Processing`, `Ready to Ship`, `Shipped`, `Out for Delivery`, `Delivered`, plus `Cancelled`.
- Customers can request cancellation only while an order is `Order Placed` or `Order Confirmed`; the owner approves or declines.
- Custom request statuses: `New`, `Quoted`, `Accepted`, `In progress`, `Done`, `Declined`.

## Deployment

See `docs/LAUNCH_CHECKLIST.md` for pre-launch placeholders, accounts, and manual tests.

### Vercel + Neon or Supabase

1. Create a Postgres database on Neon or Supabase. Use the pooled URL for `DATABASE_URL` and the direct URL for `DIRECT_URL`.
2. Add all environment variables to the Vercel project, including MSG91 template IDs, Upstash, and `CRON_SECRET`.
3. Keep the default build command `prisma generate && next build`.
4. Apply migrations before the first release with `npx prisma migrate deploy --config prisma7.config.ts`.
5. Seed demo data only once in non-production/staging as needed: `npx prisma db seed --config prisma7.config.ts`.
6. Deploy the repository to Vercel and verify `/api/health` and cron execution.

### Razorpay

- Start in test mode. Set `APP_URL` to the deployed domain.
- Configure the webhook URL as `https://<your-domain>/api/payments/razorpay/webhook`.
- Subscribe to `payment.captured`, `order.paid` and `payment.failed`.
- Set `RAZORPAY_WEBHOOK_SECRET` to the webhook secret shown by Razorpay.
- Webhook requests are signature-verified and deduplicated with `x-razorpay-event-id`.

### Cron

`vercel.json` schedules `/api/cron/release-unpaid` every 10 minutes to release stock for unpaid Razorpay orders. Vercel sends `CRON_SECRET` as an authorization bearer token when the variable is set. The endpoint also accepts a manual `POST` with the same bearer token.

### Cloudinary

- Set the three Cloudinary environment variables.
- Uploads are signed server-side. Allowed folders are `products` and `custom-requests`.
- Product image URLs must be HTTPS URLs on `res.cloudinary.com`.

### SMS

Use `SMS_PROVIDER=msg91` in production with the three MSG91 variables. The console provider only logs OTPs to the development server and is blocked in production.

## Before go-live

The owner must replace or fill in:

- founder story
- real customer reviews
- phone and WhatsApp numbers
- email address
- shipping, returns and cancellation policies
- final product catalogue and prices
- live Razorpay keys and webhook secret

These are editable through store settings, reviews and the catalogue endpoints; no code changes are required.

See `CLAUDE.md` and `docs/BACKEND_PLAN.md` for decisions and the original phase plan.
