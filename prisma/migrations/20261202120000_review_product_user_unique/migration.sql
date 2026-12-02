ALTER TABLE "Review" ADD COLUMN IF NOT EXISTS "userId" TEXT;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'Review_userId_fkey'
  ) THEN
    ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- Deduplicate existing customer reviews, keeping newest
DELETE FROM "Review" r
USING (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY "productId", "userId" ORDER BY "createdAt" DESC, id DESC) AS rn
  FROM "Review"
  WHERE "productId" IS NOT NULL AND "userId" IS NOT NULL
) d
WHERE r.id = d.id AND d.rn > 1;

CREATE UNIQUE INDEX IF NOT EXISTS "Review_productId_userId_key" ON "Review"("productId", "userId");
