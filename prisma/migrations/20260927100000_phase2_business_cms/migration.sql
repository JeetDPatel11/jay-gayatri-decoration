-- AlterTable
ALTER TABLE "Folder" ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "altText" TEXT,
ADD COLUMN     "caption" TEXT,
ADD COLUMN     "isFeatured" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sortOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "businessName" TEXT,
    "ownerName" TEXT,
    "phone" TEXT,
    "whatsapp" TEXT,
    "email" TEXT,
    "addressLine1" TEXT,
    "addressLine2" TEXT,
    "city" TEXT,
    "region" TEXT,
    "postalCode" TEXT,
    "country" TEXT,
    "businessHours" TEXT,
    "serviceArea" TEXT,
    "mapUrl" TEXT,
    "tagline" TEXT,
    "aboutText" TEXT,
    "websiteUrl" TEXT,
    "instagramUrl" TEXT,
    "facebookUrl" TEXT,
    "pinterestUrl" TEXT,
    "youtubeUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "summary" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "imageMediaId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Service_slug_key" ON "Service"("slug");

-- CreateIndex
CREATE INDEX "Service_isPublished_sortOrder_idx" ON "Service"("isPublished", "sortOrder");

-- CreateIndex
CREATE INDEX "Folder_isPublished_sortOrder_idx" ON "Folder"("isPublished", "sortOrder");

-- CreateIndex
CREATE INDEX "Media_folderId_isPublished_sortOrder_idx" ON "Media"("folderId", "isPublished", "sortOrder");

-- CreateIndex
CREATE INDEX "Media_isFeatured_idx" ON "Media"("isFeatured");

-- AddForeignKey
ALTER TABLE "Service" ADD CONSTRAINT "Service_imageMediaId_fkey" FOREIGN KEY ("imageMediaId") REFERENCES "Media"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Keep existing gallery content visible. New folders and media default to unpublished.
UPDATE "Folder" SET "isPublished" = true;
UPDATE "Media" SET "isPublished" = true;

-- Create the single settings row with no invented business information.
INSERT INTO "SiteSettings" ("id") VALUES ('singleton');

-- Preserve the existing static service copy as admin-only drafts for review.
INSERT INTO "Service" ("id", "title", "slug", "summary", "description", "sortOrder", "isPublished") VALUES
  ('legacy-service-wedding', 'Wedding', 'wedding', 'Mandap design, aisle florals, entrance gates, and complete venue styling for the wedding day.', 'Mandap design, aisle florals, entrance gates, and complete venue styling for the wedding day.', 0, false),
  ('legacy-service-reception', 'Reception', 'reception', 'Stage backdrops, centrepieces, walkways, and warm lighting for evening celebrations.', 'Stage backdrops, centrepieces, walkways, and warm lighting for evening celebrations.', 1, false),
  ('legacy-service-engagement', 'Engagement', 'engagement', 'Intimate floral stages, photo corners, and seating décor for ring ceremonies.', 'Intimate floral stages, photo corners, and seating décor for ring ceremonies.', 2, false),
  ('legacy-service-haldi', 'Haldi', 'haldi', 'Marigold, banana-leaf, and sunshine palettes for joyful Haldi mornings.', 'Marigold, banana-leaf, and sunshine palettes for joyful Haldi mornings.', 3, false),
  ('legacy-service-mehndi', 'Mehndi', 'mehndi', 'Lounge seating, swing décor, and colourful florals for Mehndi gatherings.', 'Lounge seating, swing décor, and colourful florals for Mehndi gatherings.', 4, false),
  ('legacy-service-sangeet', 'Sangeet', 'sangeet', 'Performance stages, dance floors, and festive lighting for Sangeet nights.', 'Performance stages, dance floors, and festive lighting for Sangeet nights.', 5, false);
