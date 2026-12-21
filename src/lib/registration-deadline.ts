/**
 * Centralized configuration and timezone-aware helpers for the
 * Ramanujan Day 2026 participation registration closing deadlines.
 *
 * Competition-wise registration availability:
 * - Poster Making Competition: OPEN until 21 December 2026, 11:59 PM IST (2026-12-21T23:59:00+05:30)
 * - PPT Presentation Competition: CLOSED (21 December 2026, 2:00 PM IST)
 * - AI Film Making Competition: CLOSED (20 December 2026, 4:00 PM IST)
 * - Mathematics Quiz Competition: CLOSED (20 December 2026, 4:00 PM IST)
 */

export const REGISTRATION_DEADLINE_TIMEZONE = "Asia/Kolkata" as const;

export const ORIGINAL_REGISTRATION_DEADLINE_ISO =
  "2026-12-20T16:00:00+05:30" as const;

export const PPT_REGISTRATION_DEADLINE_ISO =
  "2026-12-21T14:00:00+05:30" as const;

export const REGISTRATION_DEADLINE_ISO =
  "2026-12-21T23:59:00+05:30" as const;
export const REGISTRATION_DEADLINE_DISPLAY =
  "21 December 2026 · 11:59 PM IST" as const;
export const REGISTRATION_DEADLINE_SHORT =
  "21 December 2026, 11:59 PM IST" as const;

export const REGISTRATION_DEADLINE_MS: number = Date.parse(
  REGISTRATION_DEADLINE_ISO
);

if (Number.isNaN(REGISTRATION_DEADLINE_MS)) {
  throw new Error(
    `Invalid REGISTRATION_DEADLINE_ISO: ${REGISTRATION_DEADLINE_ISO}`
  );
}

export const COMPETITION_DEADLINES_ISO: Record<string, string> = {
  "AI Film Making Competition": ORIGINAL_REGISTRATION_DEADLINE_ISO,
  "Mathematics Quiz Competition": ORIGINAL_REGISTRATION_DEADLINE_ISO,
  "Poster Making Competition": REGISTRATION_DEADLINE_ISO,
  "PPT Presentation Competition": PPT_REGISTRATION_DEADLINE_ISO,
};

export const COMPETITION_DEADLINES_DISPLAY: Record<string, string> = {
  "AI Film Making Competition": "20 December 2026 · 4:00 PM IST",
  "Mathematics Quiz Competition": "20 December 2026 · 4:00 PM IST",
  "Poster Making Competition": REGISTRATION_DEADLINE_DISPLAY,
  "PPT Presentation Competition": "21 December 2026 · 2:00 PM IST",
};

export type ClockInput = Date | number;

export interface CountdownTime {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isClosed: boolean;
}

export interface CompetitionDeadlineStatus {
  isClosed: boolean;
  deadline: string;
  deadlineDisplay: string;
}

export interface RegistrationStatusPayload {
  isClosed: boolean;
  serverTimeMs: number;
  deadline: string;
  deadlineDisplay: string;
  timezone: string;
  competitions: Record<string, CompetitionDeadlineStatus>;
}

export const GENTLE_COMPETITION_CLOSED_MESSAGE =
  "Registration for Poster Making Competition has now closed. Thank you for your enthusiasm and interest in Ramanujan Day 2026!" as const;

export const REGISTRATION_CLOSED_CONTENT = {
  heading: "REGISTRATION HAS NOW CLOSED",
  paragraphs: [
    GENTLE_COMPETITION_CLOSED_MESSAGE,
    "The extended registration window for Poster Making Competition closed on 21 December 2026 at 11:59 PM IST (PPT Presentation closed on 21 December 2026 at 2:00 PM IST; AI Film Making and Mathematics Quiz closed on 20 December 2026 at 4:00 PM IST).",
    "We look forward to welcoming all registered participants and celebrating the spirit of mathematics together!",
  ],
} as const;

/**
 * Resolves an optional injectable clock value (for deterministic testing)
 * or falls back to the current server/runtime epoch milliseconds.
 */
export function getNowMs(now?: ClockInput): number {
  if (now instanceof Date) {
    return now.getTime();
  }
  if (typeof now === "number") {
    return now;
  }
  return Date.now();
}

/**
 * Returns the closing deadline timestamp (ms) for a specific competition,
 * or 0 (always closed) for unknown competitions.
 */
export function getCompetitionDeadlineMs(competition: string): number {
  const iso = COMPETITION_DEADLINES_ISO[competition];
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Returns true if registration for the given competition is closed at `now`.
 * Requests arriving at or after the exact deadline millisecond are treated as closed.
 */
export function isCompetitionRegistrationClosed(
  competition: string,
  now?: ClockInput
): boolean {
  const deadlineMs = getCompetitionDeadlineMs(competition);
  if (deadlineMs <= 0) return true;
  return getNowMs(now) >= deadlineMs;
}

/**
 * Returns true only when ALL competitions are closed (at or after 2026-12-21T23:59:00+05:30).
 */
export function isRegistrationClosed(now?: ClockInput): boolean {
  const nowMs = getNowMs(now);
  return Object.keys(COMPETITION_DEADLINES_ISO).every((comp) =>
    isCompetitionRegistrationClosed(comp, nowMs)
  );
}

/**
 * Computes remaining DD : HH : MM : SS until the active reopened deadline.
 */
export function getRemainingTime(now?: ClockInput): CountdownTime {
  const nowMs = getNowMs(now);
  const diff = REGISTRATION_DEADLINE_MS - nowMs;

  if (diff <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isClosed: true,
    };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    days,
    hours,
    minutes,
    seconds,
    isClosed: false,
  };
}

/**
 * Returns the server-authoritative registration status snapshot, including
 * per-competition open/closed status.
 */
export function getRegistrationStatus(
  now?: ClockInput
): RegistrationStatusPayload {
  const serverTimeMs = getNowMs(now);
  const competitions: Record<string, CompetitionDeadlineStatus> = {};

  for (const [comp, deadline] of Object.entries(COMPETITION_DEADLINES_ISO)) {
    competitions[comp] = {
      isClosed: isCompetitionRegistrationClosed(comp, serverTimeMs),
      deadline,
      deadlineDisplay:
        COMPETITION_DEADLINES_DISPLAY[comp] ?? REGISTRATION_DEADLINE_DISPLAY,
    };
  }

  return {
    isClosed: isRegistrationClosed(serverTimeMs),
    serverTimeMs,
    deadline: REGISTRATION_DEADLINE_ISO,
    deadlineDisplay: REGISTRATION_DEADLINE_DISPLAY,
    timezone: REGISTRATION_DEADLINE_TIMEZONE,
    competitions,
  };
}

/**
 * Standard JSON payload returned with HTTP 410 Gone when all registrations are closed.
 */
export function getRegistrationClosedResponsePayload() {
  return {
    success: false as const,
    closed: true as const,
    code: "REGISTRATION_CLOSED" as const,
    deadline: REGISTRATION_DEADLINE_ISO,
    deadlineDisplay: REGISTRATION_DEADLINE_DISPLAY,
    message: GENTLE_COMPETITION_CLOSED_MESSAGE,
  };
}

/**
 * Standard JSON payload returned with HTTP 410 Gone when a specific competition is closed.
 */
export function getCompetitionClosedResponsePayload(competition: string) {
  const message =
    competition === "Poster Making Competition"
      ? GENTLE_COMPETITION_CLOSED_MESSAGE
      : `Registration for ${competition} has now closed. Thank you for your interest in Ramanujan Day 2026.`;

  return {
    success: false as const,
    closed: true as const,
    code: "COMPETITION_REGISTRATION_CLOSED" as const,
    competition,
    deadline:
      COMPETITION_DEADLINES_ISO[competition] ?? ORIGINAL_REGISTRATION_DEADLINE_ISO,
    deadlineDisplay:
      COMPETITION_DEADLINES_DISPLAY[competition] ??
      "20 December 2026 · 4:00 PM IST",
    message,
  };
}
