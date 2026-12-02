# Fixes

Read this file before starting work. Tick items only when done. Keep it updated.

- [x] **0. Finish in-flight featured-coupon change** - Settings dropdown of active coupons -> `StoreSettings.featuredCouponCode` -> home banner shows that coupon's real discount, hidden if missing/inactive/expired. Run `npm install server-only` and make vitest work with it (alias it to an empty module in `vitest.config.ts`). Fix the 10 lint warnings and run `npm run format`. All checks green.
- [x] **1. SECURITY: public custom-request serialization** - `serializeCustomRequest` in `src/server/services/custom-requests.ts` still returns `ownerNotes` and is used by the PUBLIC custom-request GET/POST. Create `serializePublicCustomRequest` without `ownerNotes` for public routes; keep the full one only for admin. Add a test asserting `ownerNotes` is undefined in the public response. *(verified done on GitHub)*
- [x] **2. STYLING: replace Tailwind with CSS Modules** - Tailwind is NOT installed. Every page in `app/admin/**` and the static pages use Tailwind classes, so they render unstyled. Rewrite with CSS Modules + existing design tokens + `src/components/ui` primitives. Admin gets a proper sidebar layout. *(verified done on GitHub)*
- [x] **3. Static pages into storefront + settings-driven content** - Move `app/about`, `contact`, `privacy`, `terms`, `shipping-policy` into `app/(store)/`. Add `/refund-policy`. Founder story, contact details and policies come from `getStoreSettings()` (placeholder text if empty). Update `sitemap.ts`. *(verified done on GitHub)*
- [x] **4. (done in step 0)**
- [x] **5. Analytics page** - today/7d/30d orders and revenue in ₹ (`formatPaise`), pending orders, new custom requests, low stock, top products. Fix the mislabelled "Customers" card.
- [x] **6. neededBy date handling** - allow today and future dates by comparing calendar dates in Asia/Kolkata (not timestamps); store date-only. Add a test.


