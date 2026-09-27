CREATE TABLE "EnquiryRateLimit" (
    "id" TEXT NOT NULL,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnquiryRateLimit_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "EnquiryRateLimit_expiresAt_idx" ON "EnquiryRateLimit"("expiresAt");
