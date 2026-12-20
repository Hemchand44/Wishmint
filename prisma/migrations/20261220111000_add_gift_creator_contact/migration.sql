-- AlterTable
ALTER TABLE "Gift" ADD COLUMN "creatorPhone" TEXT,
ADD COLUMN "creatorEmail" TEXT;

-- CreateIndex
CREATE INDEX "Gift_creatorPhone_idx" ON "Gift"("creatorPhone");

-- CreateIndex
CREATE INDEX "Gift_creatorEmail_idx" ON "Gift"("creatorEmail");
