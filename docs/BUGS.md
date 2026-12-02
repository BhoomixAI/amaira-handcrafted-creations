# Bug Tracker

| ID | Severity | Area | File:Line | Description | Status | How Verified |
|----|----------|------|-----------|-------------|--------|-------------|
| B1 | Low | Demo values | prisma/seed.ts:304-307 | HAPPY10 coupon code and demo products in seed data. Marked as demo per project rules. | Open | Verified via `grep` for HAPPY10 |
| B2 | Low | Demo data | prisma/seed.ts:83-220 | All product slugs are "demo-*" variants. Replace with real products before go-live. | Open | Verified via `grep` for demo slugs |
| B3 | Low | Demo phone numbers | Multiple test and component files | Phone numbers like 9876543210, +91 98765 43210 used in tests and placeholders. | Open | Verified via `grep` for phone patterns |
| B4 | Low | Missing pages | app/ Root | No `/terms`, `/privacy`, `/contact` pages exist; footer links point to missing routes. Per project rules, owner to fill these in. | Open | Verified via `grep` for /terms/\|/privacy/\|/contact |
| B5 | Medium | Prettier style | 71 files | Prettier formatting warnings across codebase. Fixed by running `npx prettier --write .`. | Fixed | Verified `npm run format:check` passes |
| B6 | Medium | ESLint warnings | 5 files | Unused variable warnings in admin/layout.tsx, admin/login/page.tsx, admin/orders/page.tsx. Pre-existing, not introduced by this change. | Open | Verified via `npm run lint` |
| B7 | Critical | Build Turbopack | 8 files | `use client` directive missing in Admin pages and custom page. These are pre-existing Server Component architectural issues, not related to this merge. | Open | Verified via `npm run build` output |
| B8 | Critical | npm audit | 1 vulnerability | `cross-spawn` 7.0.0-7.0.6: Command injection on Windows. Pre-existing dependency vulnerability. | Open | Verified via `npm audit` |
