DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'ProductEvent'
  ) THEN
    ALTER TABLE "ProductEvent" ADD COLUMN IF NOT EXISTS "dedupeKey" TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS "ProductEvent_productId_dedupeKey_key" ON "ProductEvent"("productId", "dedupeKey");
  END IF;
END $$;
