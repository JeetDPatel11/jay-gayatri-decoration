-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "secureUrl" TEXT,
ADD COLUMN     "storageKey" TEXT,
ADD COLUMN     "storageProvider" TEXT NOT NULL DEFAULT 'local';

-- CreateIndex
CREATE UNIQUE INDEX "Media_storageProvider_storageKey_key" ON "Media"("storageProvider", "storageKey");

