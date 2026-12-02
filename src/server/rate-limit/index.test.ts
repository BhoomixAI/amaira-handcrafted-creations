import { beforeEach, describe, expect, it, vi } from "vitest";
import { getRateLimiter, resetRateLimiterForTests, setRateLimiter } from ".";

describe("rate limiter", () => {
  beforeEach(() => {
    resetRateLimiterForTests();
    vi.unstubAllEnvs();
  });

  it("blocks requests above the limit", async () => {
    const limiter = getRateLimiter();
    expect(await limiter.allow("login", 2, 1000)).toBe(true);
    expect(await limiter.allow("login", 2, 1000)).toBe(true);
    expect(await limiter.allow("login", 2, 1000)).toBe(false);
    expect(await limiter.allow("other", 2, 1000)).toBe(true);
  });

  it("keeps separate buckets for different keys", async () => {
    const limiter = getRateLimiter();
    expect(await limiter.allow("phone:a", 1, 1000)).toBe(true);
    expect(await limiter.allow("phone:a", 1, 1000)).toBe(false);
    expect(await limiter.allow("phone:b", 1, 1000)).toBe(true);
  });

  it("supports injected limiter", async () => {
    const custom = { allow: vi.fn().mockResolvedValue(false) };
    setRateLimiter(custom);
    expect(await getRateLimiter().allow("k", 1, 1000)).toBe(false);
    expect(custom.allow).toHaveBeenCalledWith("k", 1, 1000);
  });
});
