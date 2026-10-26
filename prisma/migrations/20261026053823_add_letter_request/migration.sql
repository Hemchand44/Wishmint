-- CreateTable
CREATE TABLE "LetterRequest" (
    "id" TEXT NOT NULL,
    "visitor" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LetterRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LetterRequest_visitor_createdAt_idx" ON "LetterRequest"("visitor", "createdAt");

-- CreateIndex
CREATE INDEX "LetterRequest_createdAt_idx" ON "LetterRequest"("createdAt");
