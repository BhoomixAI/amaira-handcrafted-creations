import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetEnvCache } from "../../env";

vi.mock("../../env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../env")>();
  return {
    ...actual,
    getEnv: () => ({
      MESSAGECENTRAL_CUSTOMER_ID: "cust",
    }),
  };
});

import { messageCentralOtpProvider } from "./messagecentral-provider";

const originalFetch = global.fetch;

beforeEach(() => {
  process.env.MESSAGECENTRAL_AUTH_TOKEN = "env-auth-token";
});

afterEach(() => {
  global.fetch = originalFetch;
  resetEnvCache();
  delete process.env.MESSAGECENTRAL_AUTH_TOKEN;
  vi.restoreAllMocks();
});

describe("messageCentralOtpProvider", () => {
  it("sends OTP using env auth token and returns verificationId", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { verificationId: 12345 } }),
    }) as unknown as typeof fetch;

    const result = await messageCentralOtpProvider.send("9876543210", "123456");

    expect(result).toEqual({ providerId: "12345" });
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, init] = vi.mocked(global.fetch).mock.calls[0];
    expect(String(url)).toContain("/verification/v3/send");
    expect((init?.headers as Record<string, string>).authToken).toBe("env-auth-token");
  });

  it("validates OTP via verify API using env auth token", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ responseCode: 200, data: { verificationStatus: "VERIFICATION_COMPLETED" } }),
    }) as unknown as typeof fetch;

    const ok = await messageCentralOtpProvider.verify?.({
      phone: "9876543210",
      code: "123456",
      providerId: "12345",
    });

    expect(ok).toBe(true);
    const [url, init] = vi.mocked(global.fetch).mock.calls[0];
    expect(String(url)).toContain("/verification/v3/validateOtp");
    expect((init?.headers as Record<string, string>).authToken).toBe("env-auth-token");
  });

  it("surfaces Message Central error details without secrets", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ responseCode: 511, message: "INVALID_COUNTRY_CODE" }),
    }) as unknown as typeof fetch;

    await expect(messageCentralOtpProvider.send("9876543210", "123456")).rejects.toThrow(
      "Message Central send failed (status=400 responseCode=511 message=INVALID_COUNTRY_CODE)",
    );
  });
});
