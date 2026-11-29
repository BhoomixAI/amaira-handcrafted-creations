-- AlterTable
ALTER TABLE "ProductEvent" ADD COLUMN     "dedupeKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "ProductEvent_productId_dedupeKey_key" ON "ProductEvent"("productId", "dedupeKey");
