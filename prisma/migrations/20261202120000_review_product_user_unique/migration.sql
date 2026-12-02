-- Deduplicate existing customer reviews, keeping newest
DELETE FROM "Review" r
USING (
  SELECT id, ROW_NUMBER() OVER (PARTITION BY "productId", "userId" ORDER BY "createdAt" DESC, id DESC) AS rn
  FROM "Review"
  WHERE "productId" IS NOT NULL AND "userId" IS NOT NULL
) d
WHERE r.id = d.id AND d.rn > 1;

CREATE UNIQUE INDEX "Review_productId_userId_key" ON "Review"("productId", "userId");
