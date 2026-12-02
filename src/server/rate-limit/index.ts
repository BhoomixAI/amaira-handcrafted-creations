export interface RateLimiter {
  allow(key: string, limit: number, windowMs: number): Promise<boolean>;
}

class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, { count: number; resetAt: number }>();

  async allow(key: string, limit: number, windowMs: number): Promise<boolean> {
    const now = Date.now();
    const bucket = this.buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      this.buckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }

    if (bucket.count >= limit) return false;

    bucket.count += 1;
    return true;
  }
}

let currentLimiter: RateLimiter | undefined;
let warnedMissingUpstash = false;

function createLimiter(): RateLimiter {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    // Lazy require to avoid importing Upstash in environments that don't need it
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Ratelimit } = require("@upstash/ratelimit") as typeof import("@upstash/ratelimit");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Redis } = require("@upstash/redis") as typeof import("@upstash/redis");
    const redis = new Redis({ url, token });
    const cache = new Map<string, InstanceType<typeof Ratelimit>>();
    return {
      async allow(key: string, limit: number, windowMs: number): Promise<boolean> {
        const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
        const cacheKey = `${limit}:${windowSec}`;
        let limiter = cache.get(cacheKey);
        if (!limiter) {
          limiter = new Ratelimit({
            redis,
            limiter: Ratelimit.slidingWindow(limit, `${windowSec} s`),
            prefix: "ahc:rl",
          });
          cache.set(cacheKey, limiter);
        }
        const result = await limiter.limit(key);
        return result.success;
      },
    };
  }

  if (process.env.NODE_ENV === "production" && !warnedMissingUpstash) {
    warnedMissingUpstash = true;
    console.warn(
      "[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN not set; falling back to in-memory rate limiting.",
    );
  }

  return new InMemoryRateLimiter();
}

export function getRateLimiter(): RateLimiter {
  if (!currentLimiter) currentLimiter = createLimiter();
  return currentLimiter;
}

export function setRateLimiter(limiter: RateLimiter): void {
  currentLimiter = limiter;
}

export function resetRateLimiterForTests(): void {
  currentLimiter = new InMemoryRateLimiter();
  warnedMissingUpstash = false;
}
