# Project context for Claude Code

## The business
- **Amaira Handcraft Creation**, Delhi-based. Bio: "A little shop full of happiness. Crafts, cute finds and gifting."
- Instagram: https://www.instagram.com/amairahandcraft_creation/ (orders currently come in through Instagram DMs)
- Same-day delivery through Porter within Delhi, subject to availability.
- Sells handmade and sourced products: pipe-cleaner flowers and bouquets, keychains and charms, home decor, evil-eye hangings, fashion accessories, festive items, gifting, stationery and more. It is NOT only a pipe-cleaner shop.

## Decisions made
- **Stack:** Next.js (TypeScript, App Router), Prisma, PostgreSQL (Supabase or Neon), Cloudinary for images, deployed on Vercel. One app serves the storefront, the owner dashboard and the API, all sharing one database.
- **Payments:** Razorpay (UPI, cards, netbanking) in test mode until go-live, plus cash on delivery. The owner can mark COD orders as paid.
- **Catalogue is fully dynamic:** the owner adds categories and products from the dashboard, with no code changes.
- **Design:** follow `design-prototype/` (live version: https://claude.ai/artifact/Aq2HagaxgeDacEd8FyY7C2).
  - Colours: ink/plum `#2A1A33`, rose accent `#C2255C`, marigold `#F4B13E`, page `#FFF6F8`, card border `#F1DDE4`, muted text `#6B5A70`.
  - Fonts: Bricolage Grotesque for headings, DM Sans for body text.
  - Rounded cards (about 20px), pill buttons, touch targets at least 44px, mobile-first (most traffic comes from Instagram).

## Order statuses
Order Placed → Order Confirmed → Processing → Ready to Ship → Shipped → Out for Delivery → Delivered, plus Cancelled.
- The customer's tracking page must reflect owner status changes automatically.
- Customers can request cancellation while the order is Placed or Confirmed. The owner approves or declines.

## Custom request statuses
New, Quoted, Accepted, In progress, Done, Declined.

## Rules
- Do not invent real products or prices. Use clearly labelled demo or seed data only.
- Placeholders still to be filled by the owner: founder story, real customer reviews, phone, WhatsApp, email, and the shipping, returns and cancellation policies.
- Delivery charges and the HAPPY10 coupon in the prototype are demo values. Make delivery charges and coupons configurable in the dashboard.

## Open items
- The original project brief was cut off at section I (Custom Order Requests). The rest of the brief and the Instagram screenshots still need to be added to this file.
