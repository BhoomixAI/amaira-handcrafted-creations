-- Sync schema drift
ALTER TABLE "CustomRequest" ADD COLUMN IF NOT EXISTS "customerMessage" TEXT;
ALTER TABLE "ProductEvent" ADD COLUMN IF NOT EXISTS "dedupeKey" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS "ProductEvent_productId_dedupeKey_key" ON "ProductEvent"("productId", "dedupeKey");