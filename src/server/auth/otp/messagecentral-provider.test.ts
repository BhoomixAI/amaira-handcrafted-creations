import { afterEach, describe, expect, it, vi } from "vitest";
import { resetEnvCache } from "../../env";

vi.mock("../../env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../env")>();
  return {
    ...actual,
    getEnv: () => ({
      MESSAGECENTRAL_CUSTOMER_ID: "cust",
      MESSAGECENTRAL_AUTH_KEY: "key",
    }),
  };
});

import { messageCentralOtpProvider, resetMessageCentralTokenCache } from "./messagecentral-provider";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
  resetEnvCache();
  resetMessageCentralTokenCache();
  vi.restoreAllMocks();
});

describe("messageCentralOtpProvider", () => {
  it("sends OTP and returns verificationId", async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ token: "auth-token" }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { verificationId: 12345 } }),
      }) as unknown as typeof fetch;

    const result = await messageCentralOtpProvider.send("9876543210", "123456");

    expect(result).toEqual({ providerId: "12345" });
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it("validates OTP via verify API", async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ token: "auth-token" }) })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ responseCode: 200, data: { verificationStatus: "VERIFICATION_COMPLETED" } }),
      }) as unknown as typeof fetch;

    const ok = await messageCentralOtpProvider.verify?.({
      phone: "9876543210",
      code: "123456",
      providerId: "12345",
    });

    expect(ok).toBe(true);
  });

  it("surfaces Message Central error details without secrets", async () => {
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ token: "auth-token" }) })
      .mockResolvedValueOnce({
        ok: false,
        status: 400,
        json: async () => ({ responseCode: 511, message: "INVALID_COUNTRY_CODE" }),
      }) as unknown as typeof fetch;

    await expect(messageCentralOtpProvider.send("9876543210", "123456")).rejects.toThrow(
      "Message Central send failed (status=400 responseCode=511 message=INVALID_COUNTRY_CODE)",
    );
  });
});
