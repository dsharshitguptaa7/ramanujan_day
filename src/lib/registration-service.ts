import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  getCompetitionClosedResponsePayload,
  getRegistrationClosedResponsePayload,
  isCompetitionRegistrationClosed,
  isRegistrationClosed,
  type ClockInput,
} from "@/lib/registration-deadline";
import {
  cleanTeamDisplayName,
  normalizeTeamName,
  participationSchema,
} from "@/lib/validation";

const MAX_BODY_BYTES = 24 * 1024; // 24 KB request size limit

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

/**
 * Supports both the new nested payload ({ competition, participationType, member1, member2? })
 * and legacy flat individual payloads ({ name, enrollmentNumber, ... }).
 */
function normalizeIncomingPayload(rawBody: unknown): unknown {
  if (typeof rawBody !== "object" || rawBody === null) return rawBody;
  const obj = rawBody as Record<string, unknown>;
  if ("member1" in obj) {
    return obj;
  }
  if (
    "name" in obj &&
    (!obj.participationType || obj.participationType === "INDIVIDUAL")
  ) {
    return {
      competition: obj.competition,
      participationType: "INDIVIDUAL",
      member1: {
        name: obj.name,
        enrollmentNumber: obj.enrollmentNumber,
        course: obj.course,
        year: obj.year,
        mobileNumber: obj.mobileNumber,
        email: obj.email,
      },
      website: obj.website ?? "",
    };
  }
  return obj;
}

/**
 * Handles public Individual and Team registration POST requests.
 * Enforces the official Asia/Kolkata closing deadline on the server side
 * using an optional injectable clock for deterministic automated testing.
 */
export async function handleRegistrationPost(
  request: NextRequest,
  now?: ClockInput
): Promise<NextResponse> {
  try {
    // Authoritative server-side deadline enforcement (all competitions closed at or after 11:59 PM IST, 21 Dec 2026)
    if (isRegistrationClosed(now)) {
      return NextResponse.json(getRegistrationClosedResponsePayload(), {
        status: 410,
        headers: {
          "Cache-Control": "no-store",
        },
      });
    }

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
        { success: false, message: "Unable to read request body." },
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

    const normalizedPayload = normalizeIncomingPayload(rawBody);
    const parsed = participationSchema.safeParse(normalizedPayload);

    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".");
        if (!fieldErrors[key]) fieldErrors[key] = [];
        fieldErrors[key].push(issue.message);
      }
      return NextResponse.json(
        {
          success: false,
          message: "Please review the highlighted fields and try again.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Authoritative server-side per-competition deadline enforcement (Individual & Team)
    if (isCompetitionRegistrationClosed(data.competition, now)) {
      return NextResponse.json(
        getCompetitionClosedResponsePayload(data.competition),
        {
          status: 410,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    if (data.participationType === "INDIVIDUAL") {
      const m1 = data.member1;
      const normalizedEnrollment = m1.enrollmentNumber.trim().toUpperCase();
      const normalizedEmail = m1.email.trim().toLowerCase();
      const formattedMobile = `+91${m1.mobileNumber}`;
      const registrationId = generateRegistrationId();

      const result = await prisma.$transaction(async (tx) => {
        const existing = await tx.participation.findUnique({
          where: {
            enrollmentNumber_competition: {
              enrollmentNumber: normalizedEnrollment,
              competition: data.competition,
            },
          },
          select: { id: true },
        });

        if (existing) {
          return { status: "duplicate" as const };
        }

        const record = await tx.participation.create({
          data: {
            registrationId,
            name: m1.name.trim(),
            enrollmentNumber: normalizedEnrollment,
            course: m1.course.trim(),
            year: m1.year,
            competition: data.competition,
            participationType: "INDIVIDUAL",
            teamId: null,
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

        return { status: "created" as const, record };
      });

      if (result.status === "duplicate") {
        return NextResponse.json(
          {
            success: false,
            message: `Enrollment number ${normalizedEnrollment} is already registered for ${data.competition}.`,
            fieldErrors: {
              "member1.enrollmentNumber": [
                `Already registered for ${data.competition}.`,
              ],
            },
          },
          { status: 409 }
        );
      }

      return NextResponse.json(
        {
          success: true,
          message: "Registration successful!",
          data: {
            participationType: "INDIVIDUAL" as const,
            registrationId: result.record.registrationId,
            name: result.record.name,
            enrollmentNumber: result.record.enrollmentNumber,
            course: result.record.course,
            year: result.record.year,
            competition: result.record.competition,
            teamName: null,
            registeredAt: result.record.createdAt.toISOString(),
          },
        },
        { status: 201 }
      );
    }

    // TEAM registration: atomic 1 Team + 2 Participation records in a single transaction
    const displayTeamName = cleanTeamDisplayName(data.teamName);
    const normalizedTeam = normalizeTeamName(data.teamName);
    const e1 = data.member1.enrollmentNumber.trim().toUpperCase();
    const e2 = data.member2.enrollmentNumber.trim().toUpperCase();

    const teamResult = await prisma.$transaction(async (tx) => {
      const existingTeam = await tx.team.findUnique({
        where: { normalizedTeamName: normalizedTeam },
        select: { id: true, competition: true },
      });

      if (existingTeam) {
        return { status: "team_exists" as const };
      }

      const existingMembers = await tx.participation.findMany({
        where: {
          competition: data.competition,
          enrollmentNumber: { in: [e1, e2] },
        },
        select: { enrollmentNumber: true },
      });

      if (existingMembers.length > 0) {
        const dupEnrollments = existingMembers.map((m) => m.enrollmentNumber);
        return { status: "duplicate_member" as const, dupEnrollments };
      }

      const team = await tx.team.create({
        data: {
          teamName: displayTeamName,
          normalizedTeamName: normalizedTeam,
          competition: data.competition,
        },
        select: { id: true, teamName: true, competition: true, createdAt: true },
      });

      const regId1 = generateRegistrationId();
      const regId2 = generateRegistrationId();

      const [member1Record, member2Record] = await Promise.all([
        tx.participation.create({
          data: {
            registrationId: regId1,
            name: data.member1.name.trim(),
            enrollmentNumber: e1,
            course: data.member1.course.trim(),
            year: data.member1.year,
            competition: data.competition,
            participationType: "TEAM",
            teamId: team.id,
            mobileNumber: `+91${data.member1.mobileNumber}`,
            email: data.member1.email.trim().toLowerCase(),
          },
          select: {
            registrationId: true,
            name: true,
            enrollmentNumber: true,
            course: true,
            year: true,
          },
        }),
        tx.participation.create({
          data: {
            registrationId: regId2,
            name: data.member2.name.trim(),
            enrollmentNumber: e2,
            course: data.member2.course.trim(),
            year: data.member2.year,
            competition: data.competition,
            participationType: "TEAM",
            teamId: team.id,
            mobileNumber: `+91${data.member2.mobileNumber}`,
            email: data.member2.email.trim().toLowerCase(),
          },
          select: {
            registrationId: true,
            name: true,
            enrollmentNumber: true,
            course: true,
            year: true,
          },
        }),
      ]);

      return {
        status: "created" as const,
        team,
        members: [member1Record, member2Record] as [
          typeof member1Record,
          typeof member2Record,
        ],
      };
    });

    if (teamResult.status === "team_exists") {
      return NextResponse.json(
        {
          success: false,
          message:
            "This team name is already registered. Please choose another team name.",
          fieldErrors: {
            teamName: [
              "This team name is already taken. Please choose another team name.",
            ],
          },
        },
        { status: 409 }
      );
    }

    if (teamResult.status === "duplicate_member") {
      const fieldErrors: Record<string, string[]> = {};
      if (teamResult.dupEnrollments.includes(e1)) {
        fieldErrors["member1.enrollmentNumber"] = [
          `Enrollment ${e1} is already registered for ${data.competition}.`,
        ];
      }
      if (teamResult.dupEnrollments.includes(e2)) {
        fieldErrors["member2.enrollmentNumber"] = [
          `Enrollment ${e2} is already registered for ${data.competition}.`,
        ];
      }
      return NextResponse.json(
        {
          success: false,
          message: `One or more team members are already registered for ${data.competition}.`,
          fieldErrors,
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Both team members have been successfully registered.",
        data: {
          participationType: "TEAM" as const,
          teamId: teamResult.team.id,
          teamName: teamResult.team.teamName,
          competition: teamResult.team.competition,
          registeredAt: teamResult.team.createdAt.toISOString(),
          members: teamResult.members,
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
              "A registration with this enrollment number or team name already exists for this competition.",
          },
          { status: 409 }
        );
      }
    }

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
