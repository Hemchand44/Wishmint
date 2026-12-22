-- Film activities (scratch secret, promise wheel) + recipient replies.
-- Apply BEFORE merging/deploying to production: npx prisma migrate deploy
ALTER TABLE "Gift" ADD COLUMN "secretMessage" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Gift" ADD COLUMN "promiseOptions" TEXT NOT NULL DEFAULT '';

CREATE TABLE "GiftReply" (
    "id" TEXT NOT NULL,
    "giftId" TEXT NOT NULL,
    "emoji" TEXT,
    "message" TEXT,
    "voicePublicId" TEXT,
    "voiceDurationSeconds" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GiftReply_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "GiftReply_giftId_createdAt_idx" ON "GiftReply"("giftId", "createdAt");

ALTER TABLE "GiftReply" ADD CONSTRAINT "GiftReply_giftId_fkey"
    FOREIGN KEY ("giftId") REFERENCES "Gift"("id") ON DELETE CASCADE ON UPDATE CASCADE;
