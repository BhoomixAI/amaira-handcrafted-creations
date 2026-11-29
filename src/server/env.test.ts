import { afterEach, describe, expect, it } from "vitest";
import { getEnv, resetEnvCache } from "./env";

const originalSecret = process.env.SESSION_SECRET;

afterEach(() => {
  if (originalSecret === undefined) delete process.env.SESSION_SECRET;
  else process.env.SESSION_SECRET = originalSecret;
  resetEnvCache();
});

describe("environment validation", () => {
  it("loads valid test environment values", () => {
    resetEnvCache();
    expect(getEnv().SMS_PROVIDER).toBe("console");
  });

  it("fails with a clear message when a required value is missing", () => {
    delete process.env.SESSION_SECRET;
    resetEnvCache();
    expect(() => getEnv()).toThrow(/SESSION_SECRET/);
  });
});
