import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  adminRegistrationQuerySchema,
  buildRegistrationWhere,
} from "@/lib/admin-queries";
import { buildCsvBuffer, buildExcelBuffer } from "@/lib/export-utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const format = rawParams.format === "xlsx" ? "xlsx" : "csv";
    const parsed = adminRegistrationQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid export filter parameters." },
        { status: 400 }
      );
    }

    const query = parsed.data;
    const where = buildRegistrationWhere(query);

    const rows = await prisma.participation.findMany({
      where,
      orderBy: { createdAt: query.sort },
      select: {
        registrationId: true,
        name: true,
        enrollmentNumber: true,
        course: true,
        year: true,
        competition: true,
        mobileNumber: true,
        email: true,
        createdAt: true,
      },
    });

    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === "xlsx") {
      const buffer = await buildExcelBuffer(rows);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="ramanujan-day-2026-registrations-${dateStamp}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const csvBuffer = buildCsvBuffer(rows);
    return new NextResponse(new Uint8Array(csvBuffer), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="ramanujan-day-2026-registrations-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(
      "Admin export error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to export registrations." },
      { status: 500 }
    );
  }
}
