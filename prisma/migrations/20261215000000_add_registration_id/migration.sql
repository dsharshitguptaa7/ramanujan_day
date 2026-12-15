-- AlterTable: safely add registrationId without dropping existing rows
ALTER TABLE "Participation" ADD COLUMN "registrationId" TEXT;

-- Backfill any existing rows with a deterministic unique registrationId
UPDATE "Participation"
SET "registrationId" = 'RD2026-' || UPPER(SUBSTR(REPLACE("id", '-', ''), 1, 8))
WHERE "registrationId" IS NULL;

-- Enforce NOT NULL after backfill
ALTER TABLE "Participation" ALTER COLUMN "registrationId" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Participation_registrationId_key" ON "Participation"("registrationId");
