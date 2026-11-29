import { describe, expect, it } from "vitest";
import {
  constantTimeEqual,
  generateOtpCode,
  generateSessionToken,
  hashOtp,
  hashSessionToken,
} from "./secrets";

describe("auth secrets", () => {
  it("hashes OTPs and session tokens deterministically", () => {
    expect(hashOtp("9876543210", "123456")).toBe(hashOtp("9876543210", "123456"));
    expect(hashOtp("9876543210", "123456")).not.toBe(hashOtp("9876543210", "654321"));
    expect(hashSessionToken("token-a")).not.toBe(hashSessionToken("token-b"));
  });

  it("compares hashes in constant time", () => {
    const hash = hashSessionToken("token-a");
    expect(constantTimeEqual(hash, hash)).toBe(true);
    expect(constantTimeEqual(hash, hashSessionToken("token-b"))).toBe(false);
    expect(constantTimeEqual(hash, "short")).toBe(false);
  });

  it("generates opaque 6-digit OTPs and URL-safe tokens", () => {
    for (let index = 0; index < 20; index += 1) {
      expect(generateOtpCode()).toMatch(/^\d{6}$/);
      expect(generateSessionToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
    }
  });
});
