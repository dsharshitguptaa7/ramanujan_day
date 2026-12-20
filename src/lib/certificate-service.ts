import {
  AttendanceStatus,
  CertificateAuditAction,
  CertificateStatus,
  Prisma,
} from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { COMPETITION_OPTIONS } from "@/types/event";
import { generateCertificatePdf } from "@/lib/certificate-pdf";
import { storeCertificatePdf } from "@/lib/certificate-storage";

export const adminCertificateQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  competition: z
    .union([z.enum(COMPETITION_OPTIONS), z.literal("")])
    .optional()
    .default(""),
  attendanceStatus: z
    .enum(["NOT_MARKED", "PRESENT", "ABSENT", ""])
    .optional()
    .default(""),
  certificateStatus: z
    .enum(["NOT_RELEASED", "RELEASED", "REVOKED", ""])
    .optional()
    .default(""),
  view: z
    .enum(["all", "released", "unreleased", "pending_release", "revoked"])
    .optional()
    .default("all"),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type AdminCertificateQuery = z.output<
  typeof adminCertificateQuerySchema
>;

export function buildCertificateWhere(
  query: AdminCertificateQuery
): Prisma.ParticipationWhereInput {
  const filters: Prisma.ParticipationWhereInput[] = [];

  if (query.q) {
    filters.push({
      OR: [
        { name: { contains: query.q, mode: "insensitive" } },
        { registrationId: { contains: query.q, mode: "insensitive" } },
        { enrollmentNumber: { contains: query.q, mode: "insensitive" } },
        {
          team: {
            is: { teamName: { contains: query.q, mode: "insensitive" } },
          },
        },
      ],
    });
  }

  if (query.competition) {
    filters.push({ competition: query.competition });
  }

  if (query.attendanceStatus === "NOT_MARKED") {
    filters.push({
      OR: [
        { certificate: { is: null } },
        { certificate: { is: { attendanceStatus: "NOT_MARKED" } } },
      ],
    });
  } else if (
    query.attendanceStatus === "PRESENT" ||
    query.attendanceStatus === "ABSENT"
  ) {
    filters.push({
      certificate: { is: { attendanceStatus: query.attendanceStatus } },
    });
  }

  if (query.certificateStatus === "NOT_RELEASED") {
    filters.push({
      OR: [
        { certificate: { is: null } },
        { certificate: { is: { certificateStatus: "NOT_RELEASED" } } },
      ],
    });
  } else if (
    query.certificateStatus === "RELEASED" ||
    query.certificateStatus === "REVOKED"
  ) {
    filters.push({
      certificate: { is: { certificateStatus: query.certificateStatus } },
    });
  }

  if (query.view === "released") {
    filters.push({
      certificate: { is: { certificateStatus: "RELEASED" } },
    });
  } else if (query.view === "unreleased") {
    filters.push({
      OR: [
        { certificate: { is: null } },
        { certificate: { is: { certificateStatus: "NOT_RELEASED" } } },
      ],
    });
  } else if (query.view === "pending_release") {
    filters.push({
      certificate: {
        is: {
          attendanceStatus: "PRESENT",
          certificateStatus: "NOT_RELEASED",
        },
      },
    });
  } else if (query.view === "revoked") {
    filters.push({
      certificate: { is: { certificateStatus: "REVOKED" } },
    });
  }

  return filters.length > 0 ? { AND: filters } : {};
}

export async function getCertificateDashboardStats() {
  const [
    totalRegistered,
    presentCount,
    absentCount,
    releasedCount,
    pendingReleaseCount,
    revokedCount,
  ] = await Promise.all([
    prisma.participation.count(),
    prisma.certificate.count({ where: { attendanceStatus: "PRESENT" } }),
    prisma.certificate.count({ where: { attendanceStatus: "ABSENT" } }),
    prisma.certificate.count({ where: { certificateStatus: "RELEASED" } }),
    prisma.certificate.count({
      where: {
        attendanceStatus: "PRESENT",
        certificateStatus: "NOT_RELEASED",
      },
    }),
    prisma.certificate.count({ where: { certificateStatus: "REVOKED" } }),
  ]);

  const notMarkedCount = Math.max(0, totalRegistered - presentCount - absentCount);

  return {
    totalRegistered,
    presentCount,
    absentCount,
    notMarkedCount,
    releasedCount,
    pendingReleaseCount,
    revokedCount,
  };
}

function getAttendanceAuditAction(
  status: AttendanceStatus
): CertificateAuditAction {
  if (status === "PRESENT") return "ATTENDANCE_MARKED_PRESENT";
  if (status === "ABSENT") return "ATTENDANCE_MARKED_ABSENT";
  return "ATTENDANCE_RESET_NOT_MARKED";
}

export async function updateParticipantAttendance(params: {
  participationIds: string[];
  attendanceStatus: AttendanceStatus;
  adminId: string;
  reason?: string;
}) {
  const uniqueIds = Array.from(new Set(params.participationIds));
  if (uniqueIds.length === 0) {
    return { updatedCount: 0, skippedReleasedCount: 0 };
  }

  return prisma.$transaction(async (tx) => {
    const participations = await tx.participation.findMany({
      where: { id: { in: uniqueIds } },
      select: {
        id: true,
        certificate: {
          select: {
            id: true,
            attendanceStatus: true,
            certificateStatus: true,
          },
        },
      },
    });

    let updatedCount = 0;
    let skippedReleasedCount = 0;
    const now = new Date();

    for (const p of participations) {
      const prevAttendance: AttendanceStatus =
        p.certificate?.attendanceStatus ?? "NOT_MARKED";
      const prevCertStatus: CertificateStatus =
        p.certificate?.certificateStatus ?? "NOT_RELEASED";

      // Do not allow silently changing attendance to ABSENT/NOT_MARKED if a certificate
      // is currently RELEASED — admin must revoke first.
      if (
        prevCertStatus === "RELEASED" &&
        params.attendanceStatus !== "PRESENT"
      ) {
        skippedReleasedCount += 1;
        continue;
      }

      if (prevAttendance === params.attendanceStatus && p.certificate) {
        continue;
      }

      await tx.certificate.upsert({
        where: { participationId: p.id },
        create: {
          participationId: p.id,
          attendanceStatus: params.attendanceStatus,
          attendanceMarkedAt: now,
          attendanceMarkedByAdminId: params.adminId,
          certificateStatus: "NOT_RELEASED",
        },
        update: {
          attendanceStatus: params.attendanceStatus,
          attendanceMarkedAt: now,
          attendanceMarkedByAdminId: params.adminId,
        },
      });

      await tx.certificateAuditLog.create({
        data: {
          participationId: p.id,
          adminId: params.adminId,
          action: getAttendanceAuditAction(params.attendanceStatus),
          previousAttendance: prevAttendance,
          newAttendance: params.attendanceStatus,
          previousCertificateStatus: prevCertStatus,
          newCertificateStatus: prevCertStatus,
          reason: params.reason?.trim() || null,
        },
      });

      updatedCount += 1;
    }

    return { updatedCount, skippedReleasedCount };
  }, { maxWait: 10000, timeout: 25000 });
}

export async function releaseParticipantCertificate(params: {
  participationId: string;
  adminId: string;
}) {
  const participation = await prisma.participation.findUnique({
    where: { id: params.participationId },
    select: {
      id: true,
      name: true,
      registrationId: true,
      competition: true,
      certificate: {
        select: {
          id: true,
          attendanceStatus: true,
          certificateStatus: true,
          releasedAt: true,
        },
      },
    },
  });

  if (!participation) {
    return { ok: false as const, status: 404, message: "Participant not found." };
  }

  const cert = participation.certificate;
  if (!cert || cert.attendanceStatus !== "PRESENT") {
    return {
      ok: false as const,
      status: 400,
      message:
        "Certificate cannot be released. Student attendance must be marked PRESENT first.",
    };
  }

  if (cert.certificateStatus === "RELEASED") {
    return {
      ok: false as const,
      status: 409,
      message: "Certificate has already been released for this participant.",
    };
  }

  const isReRelease = cert.certificateStatus === "REVOKED";

  // Generate PDF using authoritative DB name and registrationId
  const pdfBytes = await generateCertificatePdf({
    studentName: participation.name,
    registrationId: participation.registrationId,
  });

  const stored = await storeCertificatePdf(
    participation.registrationId,
    pdfBytes
  );

  const now = new Date();

  const updated = await prisma.$transaction(async (tx) => {
    const freshCert = await tx.certificate.findUnique({
      where: { participationId: participation.id },
      select: { attendanceStatus: true, certificateStatus: true },
    });

    if (!freshCert || freshCert.attendanceStatus !== "PRESENT") {
      throw new Error("ATTENDANCE_NOT_PRESENT");
    }
    if (freshCert.certificateStatus === "RELEASED") {
      throw new Error("ALREADY_RELEASED");
    }

    const updatedCert = await tx.certificate.update({
      where: { participationId: participation.id },
      data: {
        certificateStatus: "RELEASED",
        releasedAt: now,
        releasedByAdminId: params.adminId,
        revokedAt: null,
        revokedByAdminId: null,
        revocationReason: null,
        pdfData: stored.pdfData ? new Uint8Array(stored.pdfData) : null,
        pdfBlobUrl: stored.pdfBlobUrl,
        pdfGeneratedAt: now,
      },
      select: {
        id: true,
        certificateStatus: true,
        releasedAt: true,
        pdfGeneratedAt: true,
      },
    });

    await tx.certificateAuditLog.create({
      data: {
        participationId: participation.id,
        adminId: params.adminId,
        action: isReRelease
          ? "CERTIFICATE_RERELEASED"
          : "CERTIFICATE_RELEASED",
        previousAttendance: "PRESENT",
        newAttendance: "PRESENT",
        previousCertificateStatus: freshCert.certificateStatus,
        newCertificateStatus: "RELEASED",
      },
    });

    return updatedCert;
  }, { maxWait: 10000, timeout: 20000 });

  return {
    ok: true as const,
    data: {
      registrationId: participation.registrationId,
      name: participation.name,
      certificate: updated,
    },
  };
}

export async function revokeParticipantCertificate(params: {
  participationId: string;
  adminId: string;
  reason: string;
}) {
  const cleanReason = params.reason.trim();
  if (cleanReason.length < 3) {
    return {
      ok: false as const,
      status: 400,
      message: "Please provide a clear reason (at least 3 characters) for revoking.",
    };
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.certificate.findUnique({
      where: { participationId: params.participationId },
      select: {
        id: true,
        attendanceStatus: true,
        certificateStatus: true,
      },
    });

    if (!existing) {
      return {
        ok: false as const,
        status: 404,
        message: "Certificate record not found.",
      };
    }

    if (existing.certificateStatus !== "RELEASED") {
      return {
        ok: false as const,
        status: 400,
        message: "Only a released certificate can be revoked.",
      };
    }

    const now = new Date();
    const updated = await tx.certificate.update({
      where: { participationId: params.participationId },
      data: {
        certificateStatus: "REVOKED",
        revokedAt: now,
        revokedByAdminId: params.adminId,
        revocationReason: cleanReason,
        pdfData: null,
        pdfBlobUrl: null,
      },
      select: {
        id: true,
        certificateStatus: true,
        revokedAt: true,
        revocationReason: true,
      },
    });

    await tx.certificateAuditLog.create({
      data: {
        participationId: params.participationId,
        adminId: params.adminId,
        action: "CERTIFICATE_REVOKED",
        previousAttendance: existing.attendanceStatus,
        newAttendance: existing.attendanceStatus,
        previousCertificateStatus: "RELEASED",
        newCertificateStatus: "REVOKED",
        reason: cleanReason,
      },
    });

    return { ok: true as const, data: updated };
  }, { maxWait: 10000, timeout: 20000 });
}
