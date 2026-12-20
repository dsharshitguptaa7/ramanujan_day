import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkScopedRateLimit } from "@/lib/rate-limit";
import { buildVerificationPath } from "@/lib/certificate-verification";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateLimit = await checkScopedRateLimit("cert-lookup", clientIp, 30, 300);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many requests. Please wait ${rateLimit.retryAfterSeconds} seconds and try again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  const rawId = request.nextUrl.searchParams.get("registrationId") ?? "";
  const registrationId = rawId.trim().toUpperCase();

  if (!registrationId || registrationId.length < 5 || registrationId.length > 40) {
    return NextResponse.json(
      {
        success: false,
        message: "Please enter a valid official Registration ID.",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const participation = await prisma.participation.findFirst({
    where: {
      registrationId: {
        equals: registrationId,
        mode: "insensitive",
      },
    },
    select: {
      registrationId: true,
      name: true,
      competition: true,
      certificate: {
        select: {
          attendanceStatus: true,
          certificateStatus: true,
          releasedAt: true,
        },
      },
    },
  });

  if (!participation) {
    return NextResponse.json(
      {
        success: true,
        data: {
          status: "NOT_FOUND",
          message:
            "We could not find a registration matching that Registration ID. Please check your ID and try again.",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const attendance = participation.certificate?.attendanceStatus ?? "NOT_MARKED";
  const certStatus = participation.certificate?.certificateStatus ?? "NOT_RELEASED";

  if (certStatus === "REVOKED") {
    return NextResponse.json(
      {
        success: true,
        data: {
          status: "REVOKED",
          message:
            "This certificate is no longer valid because it has been revoked by the organizing committee.",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (attendance === "NOT_MARKED") {
    return NextResponse.json(
      {
        success: true,
        data: {
          status: "ATTENDANCE_NOT_MARKED",
          message:
            "Your certificate eligibility is awaiting attendance confirmation by the organizing committee.",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (attendance === "ABSENT") {
    return NextResponse.json(
      {
        success: true,
        data: {
          status: "ABSENT",
          message:
            "A participation certificate has not been issued for this Registration ID because attendance was marked absent.",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (certStatus !== "RELEASED") {
    return NextResponse.json(
      {
        success: true,
        data: {
          status: "NOT_RELEASED",
          message:
            "Your attendance is confirmed, and your certificate is pending release by the organizing committee.",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        status: "RELEASED",
        registrationId: participation.registrationId,
        name: participation.name,
        competition: participation.competition,
        releasedAt: participation.certificate?.releasedAt ?? null,
        downloadUrl: `/api/certificates/${encodeURIComponent(
          participation.registrationId
        )}/download`,
        verifyUrl: buildVerificationPath(participation.registrationId),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
