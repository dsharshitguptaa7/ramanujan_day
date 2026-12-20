import crypto from "crypto";
import { generateCertificatePdf } from "@/lib/certificate-pdf";

export interface StoredCertificatePayload {
  pdfData: Buffer | null;
  pdfBlobUrl: string | null;
}

/**
 * Stores generated PDF bytes in Vercel Blob when BLOB_READ_WRITE_TOKEN is configured,
 * or falls back to storing binary bytes directly in PostgreSQL (serverless-safe,
 * zero local filesystem writes).
 */
export async function storeCertificatePdf(
  registrationId: string,
  pdfBytes: Uint8Array
): Promise<StoredCertificatePayload> {
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();

  if (blobToken) {
    const safeId = registrationId.replace(/[^A-Za-z0-9_-]/g, "");
    const filename = `certificates/${safeId}-${crypto.randomUUID()}.pdf`;

    try {
      const blobRes = await fetch(
        `https://blob.vercel-storage.com/${filename}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${blobToken}`,
            "Content-Type": "application/pdf",
            "x-api-version": "7",
          },
          body: new Uint8Array(pdfBytes),
        }
      );

      if (blobRes.ok) {
        const blobData = (await blobRes.json()) as { url?: string };
        if (blobData.url) {
          return {
            pdfData: null,
            pdfBlobUrl: blobData.url,
          };
        }
      }
    } catch (error) {
      console.error(
        "Vercel Blob certificate upload failed, falling back to PostgreSQL storage:",
        error instanceof Error ? error.message : "UnknownError"
      );
    }
  }

  return {
    pdfData: Buffer.from(pdfBytes),
    pdfBlobUrl: null,
  };
}

/**
 * Retrieves cached certificate PDF bytes from PostgreSQL or Vercel Blob.
 * If neither is present (e.g. legacy/cleared cache), regenerates from the
 * authoritative database name & registrationId.
 */
export async function loadOrRegenerateCertificatePdf(params: {
  studentName: string;
  registrationId: string;
  pdfData: Uint8Array | Buffer | null;
  pdfBlobUrl: string | null;
}): Promise<{ bytes: Uint8Array; regenerated: boolean }> {
  if (params.pdfData && params.pdfData.length > 0) {
    return {
      bytes: new Uint8Array(params.pdfData),
      regenerated: false,
    };
  }

  if (params.pdfBlobUrl) {
    try {
      const res = await fetch(params.pdfBlobUrl, { cache: "no-store" });
      if (res.ok) {
        const arr = await res.arrayBuffer();
        if (arr.byteLength > 0) {
          return {
            bytes: new Uint8Array(arr),
            regenerated: false,
          };
        }
      }
    } catch {
      // Fall through to regeneration
    }
  }

  const fresh = await generateCertificatePdf({
    studentName: params.studentName,
    registrationId: params.registrationId,
  });

  return { bytes: fresh, regenerated: true };
}
