import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  adminRegistrationQuerySchema,
  buildRegistrationWhere,
} from "@/lib/admin-queries";
import {
  buildCsvBuffer,
  buildExcelBuffer,
  buildTeamGroupedCsvBuffer,
  buildTeamGroupedExcelBuffer,
} from "@/lib/export-utils";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const format = rawParams.format === "xlsx" ? "xlsx" : "csv";
    const exportType =
      rawParams.exportType === "individual" ||
      rawParams.exportType === "team" ||
      rawParams.exportType === "team-grouped"
        ? rawParams.exportType
        : "all";

    const parsed = adminRegistrationQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid export filter parameters." },
        { status: 400 }
      );
    }

    const query = parsed.data;
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (exportType === "team-grouped") {
      const teamFilters: Prisma.TeamWhereInput[] = [];
      if (query.q) {
        teamFilters.push({
          OR: [
            { teamName: { contains: query.q, mode: "insensitive" } },
            {
              members: {
                some: {
                  OR: [
                    { name: { contains: query.q, mode: "insensitive" } },
                    {
                      enrollmentNumber: {
                        contains: query.q,
                        mode: "insensitive",
                      },
                    },
                    {
                      registrationId: {
                        contains: query.q,
                        mode: "insensitive",
                      },
                    },
                  ],
                },
              },
            },
          ],
        });
      }
      if (query.competition) {
        teamFilters.push({ competition: query.competition });
      }

      const teams = await prisma.team.findMany({
        where: teamFilters.length > 0 ? { AND: teamFilters } : {},
        orderBy: { createdAt: query.sort },
        select: {
          teamName: true,
          competition: true,
          members: {
            orderBy: { createdAt: "asc" },
            select: {
              registrationId: true,
              name: true,
              enrollmentNumber: true,
              course: true,
              year: true,
              mobileNumber: true,
              email: true,
              createdAt: true,
            },
          },
        },
      });

      const groupedRows = teams.map((t) => ({
        teamName: t.teamName,
        competition: t.competition,
        memberCount: t.members.length,
        status:
          t.members.length >= 2 ? "Complete (2/2)" : "Awaiting Second Member",
        members: t.members,
      }));

      if (format === "xlsx") {
        const buffer = await buildTeamGroupedExcelBuffer(groupedRows);
        return new NextResponse(new Uint8Array(buffer), {
          status: 200,
          headers: {
            "Content-Type":
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "Content-Disposition": `attachment; filename="ramanujan-day-2026-teams-grouped-${dateStamp}.xlsx"`,
            "Cache-Control": "no-store",
          },
        });
      }

      const csvBuffer = buildTeamGroupedCsvBuffer(groupedRows);
      return new NextResponse(new Uint8Array(csvBuffer), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="ramanujan-day-2026-teams-grouped-${dateStamp}.csv"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const effectiveQuery = {
      ...query,
      participationType:
        exportType === "individual"
          ? ("INDIVIDUAL" as const)
          : exportType === "team"
          ? ("TEAM" as const)
          : query.participationType,
    };

    const where = buildRegistrationWhere(effectiveQuery);

    const rows = await prisma.participation.findMany({
      where,
      orderBy: { createdAt: effectiveQuery.sort },
      select: {
        registrationId: true,
        name: true,
        enrollmentNumber: true,
        course: true,
        year: true,
        competition: true,
        participationType: true,
        team: {
          select: { teamName: true },
        },
        mobileNumber: true,
        email: true,
        createdAt: true,
      },
    });

    const formattedRows = rows.map((r) => ({
      ...r,
      teamName: r.team?.teamName ?? null,
    }));

    const suffix =
      exportType === "individual"
        ? "individual"
        : exportType === "team"
        ? "team"
        : "registrations";

    if (format === "xlsx") {
      const buffer = await buildExcelBuffer(formattedRows);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": `attachment; filename="ramanujan-day-2026-${suffix}-${dateStamp}.xlsx"`,
          "Cache-Control": "no-store",
        },
      });
    }

    const csvBuffer = buildCsvBuffer(formattedRows);
    return new NextResponse(new Uint8Array(csvBuffer), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="ramanujan-day-2026-${suffix}-${dateStamp}.csv"`,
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
