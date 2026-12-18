import { z } from "zod";
import { Prisma } from "@prisma/client";
import { COMPETITION_OPTIONS, YEAR_OPTIONS } from "@/types/event";
import { PARTICIPATION_TYPES } from "@/lib/validation";

export const adminRegistrationQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  competition: z
    .union([z.enum(COMPETITION_OPTIONS), z.literal("")])
    .optional()
    .default(""),
  participationType: z
    .union([z.enum(PARTICIPATION_TYPES), z.literal("")])
    .optional()
    .default(""),
  course: z.string().trim().max(100).optional().default(""),
  year: z
    .union([z.enum(YEAR_OPTIONS), z.literal("")])
    .optional()
    .default(""),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid start date")
    .or(z.literal(""))
    .optional()
    .default(""),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid end date")
    .or(z.literal(""))
    .optional()
    .default(""),
  sort: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type AdminRegistrationQuery = z.output<
  typeof adminRegistrationQuerySchema
>;

export function buildRegistrationWhere(
  query: AdminRegistrationQuery
): Prisma.ParticipationWhereInput {
  const filters: Prisma.ParticipationWhereInput[] = [];

  if (query.q) {
    filters.push({
      OR: [
        { name: { contains: query.q, mode: "insensitive" } },
        { registrationId: { contains: query.q, mode: "insensitive" } },
        { enrollmentNumber: { contains: query.q, mode: "insensitive" } },
        { team: { is: { teamName: { contains: query.q, mode: "insensitive" } } } },
      ],
    });
  }

  if (query.competition) {
    filters.push({ competition: query.competition });
  }

  if (query.participationType) {
    filters.push({ participationType: query.participationType });
  }

  if (query.course) {
    filters.push({
      course: { contains: query.course, mode: "insensitive" },
    });
  }

  if (query.year) {
    filters.push({ year: query.year });
  }

  if (query.dateFrom || query.dateTo) {
    const createdAt: Prisma.DateTimeFilter = {};
    if (query.dateFrom) {
      createdAt.gte = new Date(`${query.dateFrom}T00:00:00.000Z`);
    }
    if (query.dateTo) {
      createdAt.lte = new Date(`${query.dateTo}T23:59:59.999Z`);
    }
    filters.push({ createdAt });
  }

  return filters.length > 0 ? { AND: filters } : {};
}

export const adminTeamQuerySchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  competition: z
    .union([z.enum(COMPETITION_OPTIONS), z.literal("")])
    .optional()
    .default(""),
  teamStatus: z
    .enum(["all", "complete", "awaiting"])
    .optional()
    .default("all"),
  sort: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).max(10000).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type AdminTeamQuery = z.output<typeof adminTeamQuerySchema>;
