import { z } from "zod";
import { COMPETITION_OPTIONS, YEAR_OPTIONS } from "@/types/event";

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

export const participationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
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
    .min(2, "Please enter your course (e.g., B.Sc. Mathematics, M.Sc., B.Tech).")
    .max(100, "Course name must be under 100 characters."),
  year: z.enum(YEAR_OPTIONS, {
    error: "Please select your academic year.",
  }),
  competition: z.enum(COMPETITION_OPTIONS, {
    error: "Please select a competition.",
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
  // Optional honeypot field for spam protection; must remain empty
  website: z.string().max(0, "Invalid submission.").optional().default(""),
});

export type ParticipationInput = z.input<typeof participationSchema>;
export type ParticipationValidated = z.output<typeof participationSchema>;

export interface RegistrationSuccessResponse {
  success: true;
  message: string;
  data: {
    registrationId: string;
    name: string;
    enrollmentNumber: string;
    course: string;
    year: string;
    competition: string;
    registeredAt: string;
  };
}

export interface RegistrationErrorResponse {
  success: false;
  message: string;
  fieldErrors?: Record<string, string[]>;
}
