-- CreateTable
CREATE TABLE "Participation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "enrollmentNumber" TEXT NOT NULL,
    "course" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "competition" TEXT NOT NULL,
    "mobileNumber" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Participation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Participation_competition_idx" ON "Participation"("competition");

-- CreateIndex
CREATE INDEX "Participation_createdAt_idx" ON "Participation"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Participation_enrollmentNumber_competition_key" ON "Participation"("enrollmentNumber", "competition");
