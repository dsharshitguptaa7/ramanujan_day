import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-auth";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function detectImageMimeFromBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "No image file provided." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported image format. Please upload JPEG, PNG, or WebP.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "Image size must be between 1 byte and 2 MB.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const detectedMime = detectImageMimeFromBytes(buffer);

    if (!detectedMime || !ALLOWED_MIME_TYPES.has(detectedMime)) {
      return NextResponse.json(
        {
          success: false,
          message: "File contents do not match a valid JPEG, PNG, or WebP image.",
        },
        { status: 400 }
      );
    }

    // Production serverless storage: Vercel Blob if BLOB_READ_WRITE_TOKEN is set
    const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
    if (blobToken) {
      const ext =
        detectedMime === "image/png"
          ? "png"
          : detectedMime === "image/webp"
          ? "webp"
          : "jpg";
      const filename = `organizers/${crypto.randomUUID()}.${ext}`;

      const blobRes = await fetch(
        `https://blob.vercel-storage.com/${filename}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${blobToken}`,
            "Content-Type": detectedMime,
            "x-api-version": "7",
          },
          body: new Uint8Array(buffer),
        }
      );

      if (blobRes.ok) {
        const blobData = (await blobRes.json()) as { url?: string };
        if (blobData.url) {
          return NextResponse.json(
            { success: true, url: blobData.url },
            { status: 201 }
          );
        }
      }
    }

    // Serverless-safe fallback: return validated Data URL stored in PostgreSQL
    const dataUrl = `data:${detectedMime};base64,${buffer.toString("base64")}`;
    return NextResponse.json(
      { success: true, url: dataUrl },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "Image upload error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to process image upload." },
      { status: 500 }
    );
  }
}
