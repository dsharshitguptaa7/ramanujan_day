import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/admin-auth";
import { YEAR_OPTIONS } from "@/types/event";
import { normalizeIndianMobile } from "@/lib/validation";

const adminPatchRegistrationSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  course: z.string().trim().min(2).max(100).optional(),
  year: z.enum(YEAR_OPTIONS).optional(),
  mobileNumber: z
    .string()
    .trim()
    .transform((v) => normalizeIndianMobile(v))
    .refine((v) => /^[6-9]\d{9}$/.test(v), {
      message: "Enter a valid 10-digit Indian mobile number.",
    })
    .transform((v) => `+91${v}`)
    .optional(),
  email: z.string().trim().toLowerCase().email().max(160).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ registrationId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { registrationId } = await context.params;
    const normalizedId = decodeURIComponent(registrationId).trim().toUpperCase();
    const body = await request.json();
    const parsed = adminPatchRegistrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid participant update payload.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await prisma.participation.update({
      where: { registrationId: normalizedId },
      data: parsed.data,
      select: {
        registrationId: true,
        name: true,
        course: true,
        year: true,
        mobileNumber: true,
        email: true,
        participationType: true,
        teamId: true,
      },
    });

    return NextResponse.json(
      { success: true, data: updated },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "Admin registration update error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to update registration." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ registrationId: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { registrationId } = await context.params;
    const normalizedId = decodeURIComponent(registrationId).trim().toUpperCase();

    const deleted = await prisma.$transaction(async (tx) => {
      const existing = await tx.participation.findUnique({
        where: { registrationId: normalizedId },
        select: { id: true, teamId: true },
      });

      if (!existing) {
        return null;
      }

      await tx.participation.delete({ where: { id: existing.id } });

      if (existing.teamId) {
        const remaining = await tx.participation.count({
          where: { teamId: existing.teamId },
        });
        if (remaining === 0) {
          await tx.team.delete({ where: { id: existing.teamId } });
        }
      }

      return existing;
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Registration not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(
      "Admin registration delete error:",
      error instanceof Error ? error.name : "UnknownError"
    );
    return NextResponse.json(
      { success: false, message: "Failed to delete registration." },
      { status: 500 }
    );
  }
}
