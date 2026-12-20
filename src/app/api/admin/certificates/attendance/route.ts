import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { updateParticipantAttendance } from "@/lib/certificate-service";

const attendanceSchema = z.object({
  participationIds: z
    .array(z.string().uuid())
    .min(1, "Select at least one participant.")
    .max(200, "Cannot update more than 200 participants at once."),
  attendanceStatus: z.enum(["NOT_MARKED", "PRESENT", "ABSENT"]),
  reason: z.string().trim().max(300).optional(),
});

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = attendanceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid attendance update payload.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await updateParticipantAttendance({
      participationIds: parsed.data.participationIds,
      attendanceStatus: parsed.data.attendanceStatus,
      adminId: auth.admin.id,
      reason: parsed.data.reason,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          result.skippedReleasedCount > 0
            ? `Updated ${result.updatedCount} record(s). Skipped ${result.skippedReleasedCount} record(s) with already-released certificates (revoke first).`
            : `Attendance updated for ${result.updatedCount} participant(s).`,
        data: result,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error(
      "Attendance update error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to update attendance." },
      { status: 500 }
    );
  }
}
