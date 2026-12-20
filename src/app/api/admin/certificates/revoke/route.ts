import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-auth";
import { revokeParticipantCertificate } from "@/lib/certificate-service";

const revokeSchema = z.object({
  participationId: z.string().uuid("Invalid participation ID."),
  reason: z
    .string()
    .trim()
    .min(3, "Revocation reason must be at least 3 characters.")
    .max(500, "Revocation reason is too long."),
});

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = revokeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            parsed.error.issues[0]?.message || "Invalid revocation request.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await revokeParticipantCertificate({
      participationId: parsed.data.participationId,
      adminId: auth.admin.id,
      reason: parsed.data.reason,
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
        message: "Certificate revoked and invalidated.",
        data: result.data,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error(
      "Certificate revoke error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to revoke certificate." },
      { status: 500 }
    );
  }
}
