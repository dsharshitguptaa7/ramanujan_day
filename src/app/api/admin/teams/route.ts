import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth";
import { adminTeamQuerySchema } from "@/lib/admin-queries";

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = adminTeamQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid team query parameters." },
        { status: 400 }
      );
    }

    const query = parsed.data;
    const filters: Prisma.TeamWhereInput[] = [];

    if (query.q) {
      filters.push({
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
      filters.push({ competition: query.competition });
    }

    const where: Prisma.TeamWhereInput =
      filters.length > 0 ? { AND: filters } : {};

    const allMatchingTeams = await prisma.team.findMany({
      where,
      orderBy: { createdAt: query.sort },
      select: {
        id: true,
        teamName: true,
        competition: true,
        createdAt: true,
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

    const filteredByStatus = allMatchingTeams.filter((team) => {
      if (query.teamStatus === "complete") return team.members.length >= 2;
      if (query.teamStatus === "awaiting") return team.members.length === 1;
      return true;
    });

    const totalCount = filteredByStatus.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / query.pageSize));
    const start = (query.page - 1) * query.pageSize;
    const paged = filteredByStatus.slice(start, start + query.pageSize);

    return NextResponse.json(
      {
        success: true,
        data: {
          teams: paged.map((t) => ({
            id: t.id,
            teamName: t.teamName,
            competition: t.competition,
            memberCount: t.members.length,
            status:
              t.members.length >= 2
                ? "Complete (2/2)"
                : "Awaiting Second Member",
            createdAt: t.createdAt,
            members: t.members,
          })),
          pagination: {
            totalCount,
            page: query.page,
            pageSize: query.pageSize,
            totalPages,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Admin teams fetch error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to load teams." },
      { status: 500 }
    );
  }
}
