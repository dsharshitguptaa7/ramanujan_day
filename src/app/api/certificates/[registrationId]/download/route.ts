import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CERTIFICATE_CONFIG } from "@/lib/certificate-config";
import { loadOrRegenerateCertificatePdf, storeCertificatePdf } from "@/lib/certificate-storage";
import { checkScopedRateLimit } from "@/lib/rate-limit";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ registrationId: string }> }
) {
  const clientIp = getClientIp(request);
  const rateLimit = await checkScopedRateLimit("cert-download", clientIp, 20, 300);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many download requests. Please wait ${rateLimit.retryAfterSeconds} seconds.`,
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

  const { registrationId: rawId } = await context.params;
  const registrationId = decodeURIComponent(rawId).trim();

  if (!registrationId || registrationId.length < 5 || registrationId.length > 40) {
    return NextResponse.json(
      { success: false, message: "Invalid Registration ID." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Independently verify certificate release status from database
  const participation = await prisma.participation.findFirst({
    where: {
      registrationId: {
        equals: registrationId,
        mode: "insensitive",
      },
    },
    select: {
      id: true,
      name: true,
      registrationId: true,
      certificate: {
        select: {
          id: true,
          attendanceStatus: true,
          certificateStatus: true,
          pdfData: true,
          pdfBlobUrl: true,
        },
      },
    },
  });

  if (!participation || !participation.certificate) {
    return NextResponse.json(
      { success: false, message: "Certificate is not available for download." },
      { status: 404, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (
    participation.certificate.attendanceStatus !== "PRESENT" ||
    participation.certificate.certificateStatus !== "RELEASED"
  ) {
    return NextResponse.json(
      {
        success: false,
        message:
          "Certificate is not released or has been revoked and cannot be downloaded.",
      },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { bytes, regenerated } = await loadOrRegenerateCertificatePdf({
    studentName: participation.name,
    registrationId: participation.registrationId,
    pdfData: participation.certificate.pdfData,
    pdfBlobUrl: participation.certificate.pdfBlobUrl,
  });

  if (regenerated) {
    const stored = await storeCertificatePdf(participation.registrationId, bytes);
    await prisma.certificate
      .update({
        where: { id: participation.certificate.id },
        data: {
          pdfData: stored.pdfData ? new Uint8Array(stored.pdfData) : null,
          pdfBlobUrl: stored.pdfBlobUrl,
          pdfGeneratedAt: new Date(),
        },
      })
      .catch(() => {});
  }

  const safeId = participation.registrationId.replace(/[^A-Za-z0-9_-]/g, "");
  const filename = `${CERTIFICATE_CONFIG.event.downloadFilenamePrefix}-${safeId}.pdf`;

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
