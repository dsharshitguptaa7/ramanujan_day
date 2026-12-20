import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { CERTIFICATE_CONFIG } from "@/lib/certificate-config";
import { loadOrRegenerateCertificatePdf } from "@/lib/certificate-storage";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ participationId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  const { participationId } = await context.params;

  const participation = await prisma.participation.findUnique({
    where: { id: participationId },
    select: {
      id: true,
      name: true,
      registrationId: true,
      certificate: {
        select: {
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
      { success: false, message: "Certificate not found." },
      { status: 404 }
    );
  }

  if (
    participation.certificate.attendanceStatus !== "PRESENT" ||
    participation.certificate.certificateStatus !== "RELEASED"
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "Certificate is not currently released.",
      },
      { status: 403 }
    );
  }

  const { bytes } = await loadOrRegenerateCertificatePdf({
    studentName: participation.name,
    registrationId: participation.registrationId,
    pdfData: participation.certificate.pdfData,
    pdfBlobUrl: participation.certificate.pdfBlobUrl,
  });

  const safeId = participation.registrationId.replace(/[^A-Za-z0-9_-]/g, "");
  const filename = `${CERTIFICATE_CONFIG.event.downloadFilenamePrefix}-${safeId}.pdf`;

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
