import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import { participationSchema } from "@/lib/validation";

const MAX_BODY_BYTES = 16 * 1024; // 16 KB request size limit

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function generateRegistrationId(): string {
  const token = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `RD2026-${token}`;
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = await checkRateLimit(clientIp);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Too many registration attempts from your network. Please wait a few minutes and try again.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredLength = Number(contentLengthHeader);
      if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
        return NextResponse.json(
          {
            success: false,
            message: "Request payload exceeds the maximum allowed size.",
          },
          { status: 413 }
        );
      }
    }

    let rawText: string;
    try {
      rawText = await request.text();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to read request body.",
        },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        {
          success: false,
          message: "Request payload exceeds the maximum allowed size.",
        },
        { status: 413 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request payload. Expected valid JSON.",
        },
        { status: 400 }
      );
    }

    if (
      typeof rawBody === "object" &&
      rawBody !== null &&
      "website" in rawBody &&
      typeof (rawBody as { website?: unknown }).website === "string" &&
      (rawBody as { website: string }).website.trim().length > 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to process registration request.",
        },
        { status: 400 }
      );
    }

    const parsed = participationSchema.safeParse(rawBody);
    if (!parsed.success) {
      const flattened = parsed.error.flatten();
      return NextResponse.json(
        {
          success: false,
          message: "Please review the highlighted fields and try again.",
          fieldErrors: flattened.fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      name,
      enrollmentNumber,
      course,
      year,
      competition,
      mobileNumber,
      email,
    } = parsed.data;

    const normalizedEnrollment = enrollmentNumber.trim().toUpperCase();
    const normalizedEmail = email.trim().toLowerCase();
    const formattedMobile = `+91${mobileNumber}`;
    const registrationId = generateRegistrationId();

    const created = await prisma.$transaction(async (tx) => {
      const existing = await tx.participation.findUnique({
        where: {
          enrollmentNumber_competition: {
            enrollmentNumber: normalizedEnrollment,
            competition,
          },
        },
        select: { id: true },
      });

      if (existing) {
        return { duplicate: true as const };
      }

      const record = await tx.participation.create({
        data: {
          registrationId,
          name: name.trim(),
          enrollmentNumber: normalizedEnrollment,
          course: course.trim(),
          year,
          competition,
          mobileNumber: formattedMobile,
          email: normalizedEmail,
        },
        select: {
          registrationId: true,
          name: true,
          enrollmentNumber: true,
          course: true,
          year: true,
          competition: true,
          createdAt: true,
        },
      });

      return { duplicate: false as const, record };
    });

    if (created.duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: `Enrollment number ${normalizedEnrollment} is already registered for ${competition}.`,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful!",
        data: {
          registrationId: created.record.registrationId,
          name: created.record.name,
          enrollmentNumber: created.record.enrollmentNumber,
          course: created.record.course,
          year: created.record.year,
          competition: created.record.competition,
          registeredAt: created.record.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return NextResponse.json(
          {
            success: false,
            message:
              "You have already registered for this competition with this enrollment number.",
          },
          { status: 409 }
        );
      }
    }

    // Log only non-PII error metadata
    const errCode =
      error instanceof Prisma.PrismaClientKnownRequestError
        ? error.code
        : error instanceof Error
        ? error.name
        : "UnknownError";
    console.error("Registration API error:", errCode);

    return NextResponse.json(
      {
        success: false,
        message:
          "An unexpected server error occurred while saving your registration.",
      },
      { status: 500 }
    );
  }
}
