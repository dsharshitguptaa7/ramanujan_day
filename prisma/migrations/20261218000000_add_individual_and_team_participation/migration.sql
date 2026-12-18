-- CreateEnum
CREATE TYPE "ParticipationType" AS ENUM ('INDIVIDUAL', 'TEAM');

-- CreateTable
CREATE TABLE "Team" (
    "id" TEXT NOT NULL,
    "teamName" TEXT NOT NULL,
    "normalizedTeamName" TEXT NOT NULL,
    "competition" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Team_pkey" PRIMARY KEY ("id")
);

-- AlterTable: safely add participationType (default INDIVIDUAL) and optional teamId without touching existing records
ALTER TABLE "Participation" ADD COLUMN "participationType" "ParticipationType" NOT NULL DEFAULT 'INDIVIDUAL';
ALTER TABLE "Participation" ADD COLUMN "teamId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Team_normalizedTeamName_key" ON "Team"("normalizedTeamName");

-- CreateIndex
CREATE INDEX "Team_competition_idx" ON "Team"("competition");

-- CreateIndex
CREATE INDEX "Team_createdAt_idx" ON "Team"("createdAt");

-- CreateIndex
CREATE INDEX "Participation_participationType_idx" ON "Participation"("participationType");

-- CreateIndex
CREATE INDEX "Participation_teamId_idx" ON "Participation"("teamId");

-- AddForeignKey
ALTER TABLE "Participation" ADD CONSTRAINT "Participation_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "Team"("id") ON DELETE SET NULL ON UPDATE CASCADE;
