interface RateLimitEntry {
  count: number;
  resetAt: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const WINDOW_SECONDS = 10 * 60; // 10 minutes
const WINDOW_MS = WINDOW_SECONDS * 1000;
const MAX_REQUESTS = 10; // max 10 registration attempts per IP per 10 minutes

const memoryStore = new Map<string, RateLimitEntry>();

function pruneExpired(now: number) {
  if (memoryStore.size < 500) return;
  for (const [key, entry] of memoryStore.entries()) {
    if (entry.resetAt <= now) {
      memoryStore.delete(key);
    }
  }
}

function checkInMemoryRateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  pruneExpired(now);

  const existing = memoryStore.get(identifier);
  if (!existing || existing.resetAt <= now) {
    memoryStore.set(identifier, {
      count: 1,
      resetAt: now + WINDOW_MS,
    });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Distributed rate limiter using Upstash Redis REST API when
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are configured.
 * Falls back to in-memory sliding window in single-instance/local environments.
 */
export async function checkRateLimit(
  identifier: string
): Promise<RateLimitResult> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    return checkInMemoryRateLimit(identifier);
  }

  const key = `ratelimit:registrations:${identifier}`;

  try {
    const response = await fetch(`${redisUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["TTL", key],
      ]),
      cache: "no-store",
    });

    if (!response.ok) {
      return checkInMemoryRateLimit(identifier);
    }

    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 1);
    let ttl = Number(results[1]?.result ?? -1);

    if (count === 1 || ttl < 0) {
      await fetch(`${redisUrl}/expire/${encodeURIComponent(key)}/${WINDOW_SECONDS}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${redisToken}` },
        cache: "no-store",
      });
      ttl = WINDOW_SECONDS;
    }

    if (count > MAX_REQUESTS) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, ttl),
      };
    }

    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return checkInMemoryRateLimit(identifier);
  }
}

export async function checkScopedRateLimit(
  scope: string,
  identifier: string,
  maxRequests = 30,
  windowSeconds = 5 * 60
): Promise<RateLimitResult> {
  const scopedKey = `${scope}:${identifier}`;
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    const now = Date.now();
    pruneExpired(now);
    const windowMs = windowSeconds * 1000;
    const existing = memoryStore.get(scopedKey);
    if (!existing || existing.resetAt <= now) {
      memoryStore.set(scopedKey, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSeconds: 0 };
    }
    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((existing.resetAt - now) / 1000)
        ),
      };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  }

  const key = `ratelimit:${scopedKey}`;
  try {
    const response = await fetch(`${redisUrl}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${redisToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["TTL", key],
      ]),
      cache: "no-store",
    });
    if (!response.ok) {
      return checkInMemoryRateLimit(scopedKey);
    }
    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results[0]?.result ?? 1);
    let ttl = Number(results[1]?.result ?? -1);
    if (count === 1 || ttl < 0) {
      await fetch(
        `${redisUrl}/expire/${encodeURIComponent(key)}/${windowSeconds}`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${redisToken}` },
          cache: "no-store",
        }
      );
      ttl = windowSeconds;
    }
    if (count > maxRequests) {
      return { allowed: false, retryAfterSeconds: Math.max(1, ttl) };
    }
    return { allowed: true, retryAfterSeconds: 0 };
  } catch {
    return checkInMemoryRateLimit(scopedKey);
  }
}
