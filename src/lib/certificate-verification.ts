import crypto from "crypto";

function getSigningSecret(): string {
  const explicit = process.env.CERTIFICATE_VERIFY_SECRET?.trim();
  if (explicit && explicit.length >= 16) {
    return explicit;
  }
  // Server-side deterministic fallback derived from DATABASE_URL so tokens
  // remain consistent across serverless invocations even without extra env config.
  const dbUrl = process.env.DATABASE_URL || "ramanujan-day-2026-local-fallback";
  return crypto
    .createHash("sha256")
    .update(`rd2026-cert-verify:${dbUrl}`)
    .digest("hex");
}

export function createVerificationToken(registrationId: string): string {
  const normalized = registrationId.trim().toUpperCase();
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(normalized)
    .digest("hex")
    .slice(0, 32);
}

export function verifyVerificationToken(
  registrationId: string,
  token: string
): boolean {
  if (!token || typeof token !== "string") return false;
  const expected = createVerificationToken(registrationId);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(token.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildVerificationPath(registrationId: string): string {
  const token = createVerificationToken(registrationId);
  return `/verify-certificate?id=${encodeURIComponent(
    registrationId
  )}&token=${encodeURIComponent(token)}`;
}
