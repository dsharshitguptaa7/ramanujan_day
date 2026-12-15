import { z } from "zod";

export const WHATSAPP_CATEGORIES = [
  "General Queries",
  "Competition Queries",
  "Registration Queries",
  "Event Information",
] as const;

/**
 * Normalizes an international WhatsApp number into digits-only format
 * suitable for https://wa.me/INTERNATIONAL_NUMBER (no +, spaces, or brackets).
 * If a 10-digit Indian mobile number (starting with 6-9) is provided without
 * a country code, prepends "91".
 */
export function normalizeWhatsAppNumber(raw: string): string {
  let digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("00") && digits.length > 10) {
    digits = digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = "91" + digits.slice(1);
  } else if (digits.length === 10 && /^[6-9]/.test(digits)) {
    digits = "91" + digits;
  }
  return digits;
}

export function buildWhatsAppUrl(
  normalizedDigits: string,
  prefilledMessage = "Hello, I have a query regarding Ramanujan Day 2026."
): string {
  const cleanDigits = normalizeWhatsAppNumber(normalizedDigits);
  const encodedText = encodeURIComponent(prefilledMessage);
  return `https://wa.me/${cleanDigits}?text=${encodedText}`;
}

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

const photoUrlSchema = z
  .string()
  .trim()
  .max(3_000_000, "Image data is too large.")
  .optional()
  .nullable()
  .refine(
    (val) => {
      if (!val || val.length === 0) return true;
      if (/^https?:\/\//i.test(val)) return true;
      if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(val)) {
        return true;
      }
      return false;
    },
    {
      message:
        "Photo must be an HTTP(S) image URL or a valid JPEG/PNG/WebP upload.",
    }
  )
  .transform((v) => (v && v.length > 0 ? v : null));

export const facultyOrganizerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name is required (minimum 2 characters).")
    .max(120),
  designation: optionalTrimmedString(120),
  department: optionalTrimmedString(150),
  role: optionalTrimmedString(160),
  photoUrl: photoUrlSchema,
  bio: optionalTrimmedString(500),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const facultyOrganizerPatchSchema = facultyOrganizerSchema.partial();

export const studentOrganizerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name is required (minimum 2 characters).")
    .max(120),
  course: optionalTrimmedString(120),
  year: optionalTrimmedString(60),
  role: optionalTrimmedString(160),
  photoUrl: photoUrlSchema,
  bio: optionalTrimmedString(500),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const studentOrganizerPatchSchema = studentOrganizerSchema.partial();

export const whatsAppContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Contact person name is required (minimum 2 characters).")
    .max(120),
  role: optionalTrimmedString(120),
  phoneNumber: z
    .string()
    .trim()
    .transform((val) => normalizeWhatsAppNumber(val))
    .refine((val) => /^[1-9]\d{9,14}$/.test(val), {
      message:
        "Enter a valid WhatsApp number with country code (10–15 digits, e.g., +91 9876543210).",
    }),
  category: z
    .string()
    .trim()
    .min(2, "Query category is required.")
    .max(80),
  description: optionalTrimmedString(300),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const whatsAppContactPatchSchema = whatsAppContactSchema.partial();
