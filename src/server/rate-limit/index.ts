export interface RateLimiter {
  allow(key: string, limit: number, windowMs: number): boolean;
}

class InMemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, { count: number; resetAt: number }>();

  allow(key: string, limit: number, windowMs: number): boolean {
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

let currentLimiter: RateLimiter = new InMemoryRateLimiter();

export function getRateLimiter(): RateLimiter {
  return currentLimiter;
}

export function setRateLimiter(limiter: RateLimiter): void {
  currentLimiter = limiter;
}

export function resetRateLimiterForTests(): void {
  currentLimiter = new InMemoryRateLimiter();
}
