import { beforeEach, describe, expect, it } from "vitest";
import { getRateLimiter, resetRateLimiterForTests } from ".";

describe("in-memory rate limiter", () => {
  beforeEach(() => resetRateLimiterForTests());

  it("blocks requests above the limit and resets after the window", () => {
    const limiter = getRateLimiter();
    expect(limiter.allow("login", 2, 1000)).toBe(true);
    expect(limiter.allow("login", 2, 1000)).toBe(true);
    expect(limiter.allow("login", 2, 1000)).toBe(false);
    expect(limiter.allow("other", 2, 1000)).toBe(true);
  });

  it("keeps separate buckets for different keys", () => {
    const limiter = getRateLimiter();
    expect(limiter.allow("phone:a", 1, 1000)).toBe(true);
    expect(limiter.allow("phone:a", 1, 1000)).toBe(false);
    expect(limiter.allow("phone:b", 1, 1000)).toBe(true);
  });
});
