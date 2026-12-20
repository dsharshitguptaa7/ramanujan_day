-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('NOT_MARKED', 'PRESENT', 'ABSENT');

-- CreateEnum
CREATE TYPE "CertificateStatus" AS ENUM ('NOT_RELEASED', 'RELEASED', 'REVOKED');

-- CreateEnum
CREATE TYPE "CertificateAuditAction" AS ENUM ('ATTENDANCE_MARKED_PRESENT', 'ATTENDANCE_MARKED_ABSENT', 'ATTENDANCE_RESET_NOT_MARKED', 'CERTIFICATE_RELEASED', 'CERTIFICATE_REVOKED', 'CERTIFICATE_RERELEASED');

-- CreateTable
CREATE TABLE "Certificate" (
    "id" TEXT NOT NULL,
    "participationId" TEXT NOT NULL,
    "attendanceStatus" "AttendanceStatus" NOT NULL DEFAULT 'NOT_MARKED',
    "attendanceMarkedAt" TIMESTAMP(3),
    "attendanceMarkedByAdminId" TEXT,
    "certificateStatus" "CertificateStatus" NOT NULL DEFAULT 'NOT_RELEASED',
    "releasedAt" TIMESTAMP(3),
    "releasedByAdminId" TEXT,
    "revokedAt" TIMESTAMP(3),
    "revokedByAdminId" TEXT,
    "revocationReason" TEXT,
    "pdfData" BYTEA,
    "pdfBlobUrl" TEXT,
    "pdfGeneratedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Certificate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CertificateAuditLog" (
    "id" TEXT NOT NULL,
    "participationId" TEXT NOT NULL,
    "adminId" TEXT,
    "action" "CertificateAuditAction" NOT NULL,
    "previousAttendance" "AttendanceStatus",
    "newAttendance" "AttendanceStatus",
    "previousCertificateStatus" "CertificateStatus",
    "newCertificateStatus" "CertificateStatus",
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CertificateAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Certificate_participationId_key" ON "Certificate"("participationId");

-- CreateIndex
CREATE INDEX "Certificate_attendanceStatus_idx" ON "Certificate"("attendanceStatus");

-- CreateIndex
CREATE INDEX "Certificate_certificateStatus_idx" ON "Certificate"("certificateStatus");

-- CreateIndex
CREATE INDEX "Certificate_releasedAt_idx" ON "Certificate"("releasedAt");

-- CreateIndex
CREATE INDEX "CertificateAuditLog_participationId_idx" ON "CertificateAuditLog"("participationId");

-- CreateIndex
CREATE INDEX "CertificateAuditLog_adminId_idx" ON "CertificateAuditLog"("adminId");

-- CreateIndex
CREATE INDEX "CertificateAuditLog_action_idx" ON "CertificateAuditLog"("action");

-- CreateIndex
CREATE INDEX "CertificateAuditLog_createdAt_idx" ON "CertificateAuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_participationId_fkey" FOREIGN KEY ("participationId") REFERENCES "Participation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_attendanceMarkedByAdminId_fkey" FOREIGN KEY ("attendanceMarkedByAdminId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_releasedByAdminId_fkey" FOREIGN KEY ("releasedByAdminId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certificate" ADD CONSTRAINT "Certificate_revokedByAdminId_fkey" FOREIGN KEY ("revokedByAdminId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificateAuditLog" ADD CONSTRAINT "CertificateAuditLog_participationId_fkey" FOREIGN KEY ("participationId") REFERENCES "Participation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CertificateAuditLog" ADD CONSTRAINT "CertificateAuditLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminUser"("id") ON DELETE SET NULL ON UPDATE CASCADE;
