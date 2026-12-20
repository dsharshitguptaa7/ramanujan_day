/**
 * Centralized configuration and timezone-aware helpers for the
 * Ramanujan Day 2026 participation registration closing deadline.
 *
 * Official & final closing time:
 * 20 December 2026, 4:00 PM (16:00) Asia/Kolkata (IST, UTC+05:30)
 */

export const REGISTRATION_DEADLINE_ISO = "2026-12-20T16:00:00+05:30" as const;
export const REGISTRATION_DEADLINE_TIMEZONE = "Asia/Kolkata" as const;
export const REGISTRATION_DEADLINE_DISPLAY =
  "20 December 2026 · 4:00 PM IST" as const;
export const REGISTRATION_DEADLINE_SHORT =
  "20 December 2026 at 4:00 PM IST" as const;

export const REGISTRATION_DEADLINE_MS: number = Date.parse(
  REGISTRATION_DEADLINE_ISO
);

if (Number.isNaN(REGISTRATION_DEADLINE_MS)) {
  throw new Error(
    `Invalid REGISTRATION_DEADLINE_ISO: ${REGISTRATION_DEADLINE_ISO}`
  );
}

export type ClockInput = Date | number;

export interface CountdownTime {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isClosed: boolean;
}

export interface RegistrationStatusPayload {
  isClosed: boolean;
  serverTimeMs: number;
  deadline: string;
  deadlineDisplay: string;
  timezone: string;
}

export const REGISTRATION_CLOSED_CONTENT = {
  heading: "REGISTRATION HAS NOW CLOSED",
  paragraphs: [
    "Thank you for your wonderful interest in Ramanujan Day 2026!",
    "The participation registration window closed on 20 December 2026 at 4:00 PM. We sincerely appreciate your enthusiasm and willingness to be a part of this celebration of mathematics.",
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
 * Returns true at or after 2026-12-20T16:00:00+05:30.
 * Requests arriving at the exact deadline millisecond are treated as closed.
 */
export function isRegistrationClosed(now?: ClockInput): boolean {
  return getNowMs(now) >= REGISTRATION_DEADLINE_MS;
}

/**
 * Computes remaining DD : HH : MM : SS until the official closing deadline.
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
 * Returns the server-authoritative registration status snapshot.
 */
export function getRegistrationStatus(
  now?: ClockInput
): RegistrationStatusPayload {
  const serverTimeMs = getNowMs(now);
  return {
    isClosed: isRegistrationClosed(serverTimeMs),
    serverTimeMs,
    deadline: REGISTRATION_DEADLINE_ISO,
    deadlineDisplay: REGISTRATION_DEADLINE_DISPLAY,
    timezone: REGISTRATION_DEADLINE_TIMEZONE,
  };
}

/**
 * Standard JSON payload returned with HTTP 410 Gone when registration is closed.
 */
export function getRegistrationClosedResponsePayload() {
  return {
    success: false as const,
    closed: true as const,
    code: "REGISTRATION_CLOSED" as const,
    deadline: REGISTRATION_DEADLINE_ISO,
    deadlineDisplay: REGISTRATION_DEADLINE_DISPLAY,
    message:
      "Thank you for your wonderful interest in Ramanujan Day 2026! Participation registration closed on 20 December 2026 at 4:00 PM IST.",
  };
}
