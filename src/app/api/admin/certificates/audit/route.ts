import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const auditQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  page: z.coerce.number().int().min(1).max(1000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(25),
});

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = auditQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid audit query parameters." },
        { status: 400 }
      );
    }

    const { q, page, pageSize } = parsed.data;
    const where = q
      ? {
          participation: {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { registrationId: { contains: q, mode: "insensitive" as const } },
            ],
          },
        }
      : {};

    const skip = (page - 1) * pageSize;

    const [totalCount, logs] = await Promise.all([
      prisma.certificateAuditLog.count({ where }),
      prisma.certificateAuditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          action: true,
          previousAttendance: true,
          newAttendance: true,
          previousCertificateStatus: true,
          newCertificateStatus: true,
          reason: true,
          createdAt: true,
          admin: {
            select: { id: true, name: true, email: true },
          },
          participation: {
            select: {
              id: true,
              name: true,
              registrationId: true,
              competition: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          logs,
          pagination: {
            totalCount,
            page,
            pageSize,
            totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
          },
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error(
      "Audit log fetch error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to load audit logs." },
      { status: 500 }
    );
  }
}
