import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const [faculty, students] = await Promise.all([
      prisma.facultyOrganizer.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          designation: true,
          department: true,
          role: true,
          photoUrl: true,
          bio: true,
          displayOrder: true,
        },
      }),
      prisma.studentOrganizer.findMany({
        where: { isActive: true },
        orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          name: true,
          course: true,
          year: true,
          role: true,
          photoUrl: true,
          bio: true,
          displayOrder: true,
        },
      }),
    ]);

    return NextResponse.json(
      { success: true, data: { faculty, students } },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to load organizing team." },
      { status: 500 }
    );
  }
}
