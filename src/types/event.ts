import { REGISTRATION_DEADLINE_DISPLAY } from "@/lib/registration-deadline";

export const COMPETITION_OPTIONS = [
  "AI Film Making Competition",
  "Poster Making Competition",
  "Mathematics Quiz Competition",
  "PPT Presentation Competition",
] as const;

export type CompetitionTitle = (typeof COMPETITION_OPTIONS)[number];

export const YEAR_OPTIONS = [
  "First Year",
  "Second Year",
  "Third Year",
  "Fourth Year",
  "Other",
] as const;

export type AcademicYear = (typeof YEAR_OPTIONS)[number];

export interface CompetitionItem {
  id: string;
  number: string;
  title: CompetitionTitle;
  theme: string;
  description: string;
  highlights: string[];
  iconName: "film" | "palette" | "brain" | "presentation";
  accentFormula: string;
}

export interface EventScheduleItem {
  id: string;
  label: string;
  title: string;
  detail: string;
  status: "confirmed" | "configurable";
}

export const EVENT_CONFIG = {
  name: "RAMANUJAN DAY 2026",
  theme: "Beyond Numbers. Beyond Imagination.",
  tagline: "Celebrating the Genius of Srinivasa Ramanujan",
  heroSubtitle: "Where Imagination Meets Infinity.",
  date: "22 December 2026",
  day: "Tuesday",
  occasion: "National Mathematics Day – Birth Anniversary of Srinivasa Ramanujan",
  organizer: {
    department: "Department of Mathematics",
    school: "School of Basic Sciences",
    university: "Chhatrapati Shahu Ji Maharaj University",
    shortUniversity: "CSJMU, Kanpur",
    location: "Kanpur, Uttar Pradesh, India",
  },
  // Configurable fields — intentionally left as placeholders for future updates
  configurableDetails: {
    timings: "To be announced by the Department",
    venue: "Mini Auditorium, School of Basic Sciences, CSJMU, Kanpur",
    registrationDeadline: `${REGISTRATION_DEADLINE_DISPLAY} — Registration portal will close after this deadline.`,
    prizes: "To be announced",
    contact: "Department of Mathematics, School of Basic Sciences, CSJMU, Kanpur",
  },
} as const;

export const COMPETITIONS: CompetitionItem[] = [
  {
    id: "ai-film-making",
    number: "01",
    title: "AI Film Making Competition",
    theme: "The Life and Contributions of Srinivasa Ramanujan",
    description:
      "Create an innovative AI-powered short film showcasing the life, journey, mathematical genius, discoveries, and contributions of Srinivasa Ramanujan. Use AI tools, storytelling, cinematic visuals, and creative editing to bring his legacy to life.",
    highlights: [
      "AI-assisted visual storytelling & direction",
      "Historical accuracy & mathematical narrative",
      "Original script, pacing & sound design",
    ],
    iconName: "film",
    accentFormula: "∑ (1/n²) = π²/6",
  },
  {
    id: "poster-making",
    number: "02",
    title: "Poster Making Competition",
    theme: "Mathematics Through Creativity",
    description:
      "Create visually compelling posters inspired by Ramanujan's discoveries, mathematical ideas, number theory, and his extraordinary contribution to mathematics.",
    highlights: [
      "Visual interpretation of mathematical concepts",
      "Number theory & geometric aesthetics",
      "Clarity, originality & artistic composition",
    ],
    iconName: "palette",
    accentFormula: "p(n) ~ (1 / 4n√3) e^(π√(2n/3))",
  },
  {
    id: "mathematics-quiz",
    number: "03",
    title: "Mathematics Quiz Competition",
    theme: "Test Your Mathematical Intelligence",
    description:
      "An exciting intellectual challenge covering Srinivasa Ramanujan's life, mathematical theories, discoveries, number theory, and contributions.",
    highlights: [
      "Ramanujan's biography & notebooks",
      "Number theory, series & analytical puzzles",
      "Rapid-fire reasoning & problem solving",
    ],
    iconName: "brain",
    accentFormula: "1729 = 1³ + 12³ = 9³ + 10³",
  },
  {
    id: "ppt-presentation",
    number: "04",
    title: "PPT Presentation Competition",
    theme: "Exploring the Mathematical World of Ramanujan",
    description:
      "Present an insightful and creative PowerPoint presentation explaining Ramanujan's work, mathematical discoveries, theories, and their significance.",
    highlights: [
      "Structured mathematical exposition",
      "Visual proofs & modern applications",
      "Clarity of delivery & Q&A articulation",
    ],
    iconName: "presentation",
    accentFormula: "1/π = (2√2/9801) ∑ (4k)!(1103+26390k)/(k!)⁴396⁴ᵏ",
  },
];

export const SCHEDULE_ITEMS: EventScheduleItem[] = [
  {
    id: "date",
    label: "CONFIRMED DATE",
    title: "22 December 2026 (Tuesday)",
    detail: "National Mathematics Day Celebration honoring the birth anniversary of Srinivasa Ramanujan.",
    status: "confirmed",
  },
  {
    id: "timings",
    label: "EVENT TIMINGS",
    title: "Schedule & Session Timings",
    detail: EVENT_CONFIG.configurableDetails.timings,
    status: "configurable",
  },
  {
    id: "venue",
    label: "VENUE DETAILS",
    title: "Campus Venue",
    detail: EVENT_CONFIG.configurableDetails.venue,
    status: "configurable",
  },
  {
    id: "updates",
    label: "COMPETITION GUIDELINES",
    title: "Deadlines & Awards",
    detail: `Registration Deadline: ${REGISTRATION_DEADLINE_DISPLAY} — Registration portal will close after this deadline. Prizes: To be announced.`,
    status: "configurable",
  },
];
