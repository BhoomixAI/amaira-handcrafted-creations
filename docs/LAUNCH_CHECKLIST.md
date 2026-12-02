# Launch Checklist

## Placeholders to replace
- [ ] Founder story, contact phone, WhatsApp, email in store settings/content
- [ ] Real customer reviews; remove demo/seed reviews
- [ ] Shipping, returns, cancellation policy copy
- [ ] Final product catalogue, images, prices, stock, categories
- [ ] Legal/business name, GST/invoice details if required

## Accounts / env vars
- [ ] **DB**: Neon/Supabase Postgres; set `DATABASE_URL`, `DIRECT_URL`; run migrations/seed policy
- [ ] **Vercel**: project, domain, `APP_URL`, production env vars, deploy
- [ ] **Razorpay**: live `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`; webhook `https://<domain>/api/payments/razorpay/webhook` for `payment.captured`, `order.paid`, `payment.failed`
- [ ] **Cloudinary**: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- [ ] **MSG91**: `SMS_PROVIDER=msg91`, `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, `MSG91_SENDER_ID`; DLT templates for `MSG91_TEMPLATE_ORDER_PLACED`, `MSG91_TEMPLATE_OWNER_NEW_ORDER`, `MSG91_TEMPLATE_ORDER_STATUS`, `MSG91_TEMPLATE_REFUND_PROCESSED`, `MSG91_TEMPLATE_CUSTOM_REQUEST_QUOTED`
- [ ] **Upstash**: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- [ ] **Cron/Auth**: `CRON_SECRET`, strong `SESSION_SECRET`, `ADMIN_EMAIL`, strong `ADMIN_PASSWORD`

## Owner content needed
- [ ] Brand/about copy and social links
- [ ] Delivery zones, fees, free-delivery threshold, COD limits
- [ ] Coupon rules and featured coupon
- [ ] Custom order intake expectations and quote workflow

## Manual pre-launch test list
- [ ] Browse shop/category/product; add to cart/wishlist
- [ ] OTP login, profile/address save
- [ ] COD checkout creates order; tracking shows status
- [ ] Razorpay test/live payment, verify, webhook, failure path
- [ ] Admin login; update order status; customer sees tracking update
- [ ] Cancellation request, approve/decline, refund flow
- [ ] Custom request submit, admin quote/status, customer notification
- [ ] Review eligibility: delivered only, one review/product, moderation
- [ ] Rate limiting, cron release-unpaid, mobile layout, policy pages
