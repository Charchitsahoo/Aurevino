import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * Rate limiting that works across all serverless instances when Upstash Redis
 * (free tier) is configured, and falls back to per-process memory when it isn't
 * or when Redis is unreachable, so a Redis outage never takes the site down.
 */

type Result = { ok: boolean; retryAfter: number };

// ---- in-memory fallback (per process) ----
const hits = new Map<string, number[]>();

function memoryLimit(key: string, limit: number, windowMs: number): Result {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);

  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= windowMs)) hits.delete(k);
    }
  }
  return { ok: true, retryAfter: 0 };
}

// ---- Upstash Redis (shared) ----
const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
const redis =
  url && token
    ? new Redis({ url, token, retry: { retries: 1, backoff: () => 150 } })
    : null;

export const sharedRateLimitEnabled = redis !== null;

const limiters = new Map<string, Ratelimit>();
function limiterFor(limit: number, windowMs: number): Ratelimit {
  const id = `${limit}:${windowMs}`;
  let rl = limiters.get(id);
  if (!rl) {
    rl = new Ratelimit({
      redis: redis!,
      limiter: Ratelimit.slidingWindow(limit, `${Math.ceil(windowMs / 1000)} s`),
      prefix: "aurevino:rl",
      timeout: 1500, // don't let a slow Redis slow every request
    });
    limiters.set(id, rl);
  }
  return rl;
}

export async function rateLimit(key: string, limit: number, windowMs: number): Promise<Result> {
  if (redis) {
    try {
      const r = await limiterFor(limit, windowMs).limit(key);
      return {
        ok: r.success,
        retryAfter: r.success ? 0 : Math.max(1, Math.ceil((r.reset - Date.now()) / 1000)),
      };
    } catch (err) {
      console.error("rate-limit: Redis unavailable, using in-memory fallback", err);
    }
  }
  return memoryLimit(key, limit, windowMs);
}

export function clientIp(req: Request): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}
