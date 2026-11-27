# Amaira Handcraft Creation

E-commerce website and owner dashboard for **Amaira Handcraft Creation**, a Delhi-based shop of handmade crafts, cute finds and gifting ([Instagram](https://www.instagram.com/amairahandcraft_creation/)).

## Status

Design prototype approved for review. The production app has not been built yet.

- **Live clickable prototype:** https://claude.ai/artifact/Aq2HagaxgeDacEd8FyY7C2 (private to the owner until shared)
- **Prototype source:** `design-prototype/`. These `.dc.html` files are in Claude's design-canvas format and only run inside that canvas, not in a normal browser. Use them as the design and behaviour reference for the real build.

## What the prototype covers

**Customer website:** home page, shop with search, category, price and sort filters, product details with photos, colours, quantity and stock, wishlist, cart with coupon and delivery charges, checkout (guest or signed in, notes, reference image, Razorpay or cash on delivery), order confirmation, order tracking with cancellation requests, account and order history, and a custom gift request form.

**Owner dashboard:** overview with revenue, orders, COD to collect, wishlist saves, stock alerts and custom requests; orders with status updates, payment marking and cancellation approval; products with stock editing and add-a-product (new categories appear automatically); custom request inbox.

All products, prices, orders and customers in the prototype are **demo data**.

## Planned stack

- Next.js (TypeScript), with the storefront, dashboard and API in one app
- PostgreSQL with Prisma (Supabase or Neon)
- Razorpay for online payments, plus cash on delivery
- Cloudinary for product images
- Hosting on Vercel

See `CLAUDE.md` for project decisions and notes for building it.
