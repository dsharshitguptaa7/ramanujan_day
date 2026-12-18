import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth";
import {
  adminRegistrationQuerySchema,
  buildRegistrationWhere,
} from "@/lib/admin-queries";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = adminRegistrationQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid query parameters.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const query = parsed.data;
    const where = buildRegistrationWhere(query);
    const skip = (query.page - 1) * query.pageSize;

    const [
      records,
      totalCount,
      totalRegistrations,
      individualRegistrations,
      teamRegistrations,
      grouped,
      teamsWithCounts,
    ] = await Promise.all([
      prisma.participation.findMany({
        where,
        orderBy: { createdAt: query.sort },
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
          mobileNumber: true,
          email: true,
          createdAt: true,
        },
      }),
      prisma.participation.count({ where }),
      prisma.participation.count(),
      prisma.participation.count({
        where: { participationType: "INDIVIDUAL" },
      }),
      prisma.participation.count({
        where: { participationType: "TEAM" },
      }),
      prisma.participation.groupBy({
        by: ["competition"],
        _count: { competition: true },
      }),
      prisma.team.findMany({
        select: {
          id: true,
          _count: { select: { members: true } },
        },
      }),
    ]);

    const totalTeams = teamsWithCounts.length;
    const completeTeams = teamsWithCounts.filter(
      (t) => t._count.members >= 2
    ).length;
    const awaitingTeams = teamsWithCounts.filter(
      (t) => t._count.members === 1
    ).length;

    const totalPages = Math.max(1, Math.ceil(totalCount / query.pageSize));

    return NextResponse.json(
      {
        success: true,
        data: {
          records: records.map((r) => ({
            ...r,
            teamId: r.team?.id ?? null,
            teamName: r.team?.teamName ?? null,
          })),
          pagination: {
            totalCount,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
          },
          stats: {
            totalRegistrations,
            individualRegistrations,
            teamRegistrations,
            totalTeams,
            completeTeams,
            awaitingTeams,
            byCompetition: grouped.map((g) => ({
              competition: g.competition,
              count: g._count.competition,
            })),
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Admin registrations fetch error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to load registrations." },
      { status: 500 }
    );
  }
}
