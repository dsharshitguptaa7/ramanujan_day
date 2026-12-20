import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { releaseParticipantCertificate } from "@/lib/certificate-service";

const releaseSchema = z.object({
  participationId: z.string().uuid("Invalid participation ID."),
});

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = releaseSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid release request.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await releaseParticipantCertificate({
      participationId: parsed.data.participationId,
      adminId: auth.admin.id,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: result.status }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Certificate released for ${result.data.name} (${result.data.registrationId}).`,
        data: result.data,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error(
      "Certificate release error:",
      error instanceof Error ? error.message : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to release certificate." },
      { status: 500 }
    );
  }
}
