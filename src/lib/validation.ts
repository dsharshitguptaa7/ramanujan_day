import { z } from "zod";
import { COMPETITION_OPTIONS, YEAR_OPTIONS } from "@/types/event";

export const PARTICIPATION_TYPES = ["INDIVIDUAL", "TEAM"] as const;
export type ParticipationTypeValue = (typeof PARTICIPATION_TYPES)[number];

/**
 * Strips spaces, hyphens, and optional +91 / 91 / 0 prefix from an Indian mobile input
 * and validates that the resulting 10-digit number starts with 6, 7, 8, or 9.
 */
export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+91") && digits.length === 13) {
    return digits.slice(3);
  }
  if (digits.startsWith("91") && digits.length === 12) {
    return digits.slice(2);
  }
  if (digits.startsWith("0") && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
}

/**
 * Collapses internal whitespace and trims for display.
 */
export function cleanTeamDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

/**
 * Normalizes a team name to prevent duplicates caused by case or extra spaces.
 */
export function normalizeTeamName(raw: string): string {
  return cleanTeamDisplayName(raw).toLowerCase();
}

export const studentDetailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter full name (at least 2 characters).")
    .max(120, "Full name must be under 120 characters.")
    .regex(
      /^[a-zA-Z\s.'-]+$/,
      "Full name may only contain letters, spaces, periods, hyphens, and apostrophes."
    ),
  enrollmentNumber: z
    .string()
    .trim()
    .min(4, "Please enter a valid enrollment number.")
    .max(40, "Enrollment number must be under 40 characters.")
    .regex(
      /^[a-zA-Z0-9/\-_]+$/,
      "Enrollment number may only contain letters, numbers, slashes, hyphens, and underscores."
    ),
  course: z
    .string()
    .trim()
    .min(2, "Please enter course (e.g., B.Sc. Mathematics, M.Sc., B.Tech).")
    .max(100, "Course name must be under 100 characters."),
  year: z.enum(YEAR_OPTIONS, {
    error: "Please select academic year.",
  }),
  mobileNumber: z
    .string()
    .trim()
    .transform((val) => normalizeIndianMobile(val))
    .refine((val) => /^[6-9]\d{9}$/.test(val), {
      message: "Enter a valid 10-digit Indian mobile number (starting with 6–9).",
    }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(160, "Email address must be under 160 characters."),
});

export type StudentDetailsInput = z.input<typeof studentDetailsSchema>;
export type StudentDetailsValidated = z.output<typeof studentDetailsSchema>;

export const individualRegistrationSchema = z.object({
  competition: z.enum(COMPETITION_OPTIONS, {
    error: "Please select a competition.",
  }),
  participationType: z.literal("INDIVIDUAL"),
  member1: studentDetailsSchema,
  website: z.string().max(0, "Invalid submission.").optional().default(""),
});

export const teamRegistrationSchema = z
  .object({
    competition: z.enum(COMPETITION_OPTIONS, {
      error: "Please select a competition.",
    }),
    participationType: z.literal("TEAM"),
    teamName: z
      .string()
      .trim()
      .min(2, "Please enter a team name (at least 2 characters).")
      .max(80, "Team name must be under 80 characters.")
      .refine((v) => /^[a-zA-Z0-9\s._&'-]+$/.test(cleanTeamDisplayName(v)), {
        message:
          "Team name may only contain letters, numbers, spaces, and basic punctuation.",
      }),
    member1: studentDetailsSchema,
    member2: studentDetailsSchema,
    website: z.string().max(0, "Invalid submission.").optional().default(""),
  })
  .superRefine((data, ctx) => {
    const e1 = data.member1.enrollmentNumber.trim().toUpperCase();
    const e2 = data.member2.enrollmentNumber.trim().toUpperCase();
    if (e1 === e2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["member2", "enrollmentNumber"],
        message:
          "Team Member 2 must have a different enrollment number from Team Member 1.",
      });
    }
  });

export const participationSchema = z.discriminatedUnion("participationType", [
  individualRegistrationSchema,
  teamRegistrationSchema,
]);

export type ParticipationInput = z.input<typeof participationSchema>;
export type ParticipationValidated = z.output<typeof participationSchema>;

export interface RegisteredMemberSummary {
  registrationId: string;
  name: string;
  enrollmentNumber: string;
  course: string;
  year: string;
}

export interface RegistrationSuccessResponse {
  success: true;
  message: string;
  data:
    | {
        participationType: "INDIVIDUAL";
        registrationId: string;
        name: string;
        enrollmentNumber: string;
        course: string;
        year: string;
        competition: string;
        teamName: null;
        registeredAt: string;
      }
    | {
        participationType: "TEAM";
        teamId: string;
        teamName: string;
        competition: string;
        registeredAt: string;
        members: [RegisteredMemberSummary, RegisteredMemberSummary];
      };
}

export interface RegistrationErrorResponse {
  success: false;
  message: string;
  fieldErrors?: Record<string, string[]>;
}
