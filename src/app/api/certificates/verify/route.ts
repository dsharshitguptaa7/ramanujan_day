import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CERTIFICATE_CONFIG } from "@/lib/certificate-config";
import { checkScopedRateLimit } from "@/lib/rate-limit";
import { verifyVerificationToken } from "@/lib/certificate-verification";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateLimit = await checkScopedRateLimit("cert-verify", clientIp, 30, 300);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many verification requests. Please wait ${rateLimit.retryAfterSeconds} seconds.`,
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
  const token = request.nextUrl.searchParams.get("token")?.trim() || "";
  const registrationId = rawId.trim().toUpperCase();

  if (!registrationId || registrationId.length < 5 || registrationId.length > 40) {
    return NextResponse.json(
      { success: false, message: "Please enter a valid Registration ID." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Always check database status — never trust URL or token alone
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
          valid: false,
          status: "NOT_FOUND",
          message: "No certificate record found for this Registration ID.",
          event: CERTIFICATE_CONFIG.event.name,
          issuingOrganization: CERTIFICATE_CONFIG.event.issuingOrganization,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (token && !verifyVerificationToken(participation.registrationId, token)) {
    return NextResponse.json(
      {
        success: true,
        data: {
          valid: false,
          status: "INVALID_TOKEN",
          message:
            "The verification token in this link is invalid or has been tampered with.",
          event: CERTIFICATE_CONFIG.event.name,
          issuingOrganization: CERTIFICATE_CONFIG.event.issuingOrganization,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const cert = participation.certificate;
  if (!cert || cert.certificateStatus === "NOT_RELEASED" || cert.attendanceStatus !== "PRESENT") {
    return NextResponse.json(
      {
        success: true,
        data: {
          valid: false,
          status: "NOT_VALID",
          message:
            "No valid participation certificate has been released for this Registration ID.",
          event: CERTIFICATE_CONFIG.event.name,
          issuingOrganization: CERTIFICATE_CONFIG.event.issuingOrganization,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  if (cert.certificateStatus === "REVOKED") {
    return NextResponse.json(
      {
        success: true,
        data: {
          valid: false,
          status: "REVOKED",
          registrationId: participation.registrationId,
          message:
            "This certificate has been REVOKED by the organizing committee and is no longer valid.",
          event: CERTIFICATE_CONFIG.event.name,
          issuingOrganization: CERTIFICATE_CONFIG.event.issuingOrganization,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      success: true,
      data: {
        valid: true,
        status: "VALID",
        registrationId: participation.registrationId,
        name: participation.name,
        competition: participation.competition,
        event: CERTIFICATE_CONFIG.event.name,
        issuingOrganization: CERTIFICATE_CONFIG.event.issuingOrganization,
        releasedAt: cert.releasedAt,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
