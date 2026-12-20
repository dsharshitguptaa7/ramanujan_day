import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import {
  adminCertificateQuerySchema,
  buildCertificateWhere,
  getCertificateDashboardStats,
} from "@/lib/certificate-service";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = adminCertificateQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid query parameters.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const query = parsed.data;
    const where = buildCertificateWhere(query);
    const skip = (query.page - 1) * query.pageSize;

    const [totalCount, records, stats] = await Promise.all([
      prisma.participation.count({ where }),
      prisma.participation.findMany({
        where,
        orderBy: [{ createdAt: "desc" }],
        skip,
        take: query.pageSize,
        select: {
          id: true,
          registrationId: true,
          name: true,
          enrollmentNumber: true,
          course: true,
          year: true,
          competition: true,
          participationType: true,
          team: {
            select: {
              id: true,
              teamName: true,
            },
          },
          certificate: {
            select: {
              id: true,
              attendanceStatus: true,
              attendanceMarkedAt: true,
              attendanceMarkedByAdmin: {
                select: { id: true, name: true, email: true },
              },
              certificateStatus: true,
              releasedAt: true,
              releasedByAdmin: {
                select: { id: true, name: true, email: true },
              },
              revokedAt: true,
              revokedByAdmin: {
                select: { id: true, name: true, email: true },
              },
              revocationReason: true,
              pdfGeneratedAt: true,
            },
          },
        },
      }),
      getCertificateDashboardStats(),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCount / query.pageSize));

    return NextResponse.json(
      {
        success: true,
        data: {
          stats,
          records: records.map((r) => ({
            id: r.id,
            registrationId: r.registrationId,
            name: r.name,
            enrollmentNumber: r.enrollmentNumber,
            course: r.course,
            year: r.year,
            competition: r.competition,
            participationType: r.participationType,
            teamName: r.team?.teamName ?? null,
            attendanceStatus: r.certificate?.attendanceStatus ?? "NOT_MARKED",
            attendanceMarkedAt: r.certificate?.attendanceMarkedAt ?? null,
            attendanceMarkedBy:
              r.certificate?.attendanceMarkedByAdmin?.name ?? null,
            certificateStatus:
              r.certificate?.certificateStatus ?? "NOT_RELEASED",
            releasedAt: r.certificate?.releasedAt ?? null,
            releasedBy: r.certificate?.releasedByAdmin?.name ?? null,
            revokedAt: r.certificate?.revokedAt ?? null,
            revokedBy: r.certificate?.revokedByAdmin?.name ?? null,
            revocationReason: r.certificate?.revocationReason ?? null,
          })),
          pagination: {
            totalCount,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
          },
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error(
      "Admin certificates list error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to load certificate records." },
      { status: 500 }
    );
  }
}
