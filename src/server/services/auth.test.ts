import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => {
  const prisma = {
    $transaction: vi.fn(async (callback: (tx: unknown) => unknown) => callback(prisma)),
    otpCode: { create: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
    user: { findFirst: vi.fn(), upsert: vi.fn() },
    session: { create: vi.fn() },
  };
  return { prisma };
});

const otpProvider = {
  send: vi.fn(async (...args: [string, string]) => {
    void args;
  }),
  verify: undefined as undefined | ((input: { phone: string; code: string; providerId?: string | null }) => Promise<boolean>),
};

vi.mock("../auth/otp", () => ({ getOtpProvider: vi.fn(() => otpProvider) }));
vi.mock("../auth/session", () => ({
  createSession: vi.fn(async () => "session-token"),
  toPublicUser: (user: { id: string; role: string }) => ({ ...user }),
}));
vi.mock("bcryptjs", () => ({
  default: { hashSync: vi.fn(() => "dummy-hash"), compare: vi.fn() },
}));
vi.mock("./auth-merge", () => ({
  mergeGuestCart: vi.fn(async () => undefined),
  mergeWishlist: vi.fn(async () => undefined),
}));

import { getOtpProvider } from "../auth/otp";
import { hashOtp } from "../auth/secrets";
import { prisma } from "../db";
import { resetRateLimiterForTests } from "../rate-limit";
import { loginAdmin, sendOtp, verifyOtp } from "./auth";
import { mergeWishlist } from "./auth-merge";

const otpCreate = prisma.otpCode.create as unknown as ReturnType<typeof vi.fn>;
const otpFindFirst = prisma.otpCode.findFirst as unknown as ReturnType<typeof vi.fn>;
const otpUpdate = prisma.otpCode.update as unknown as ReturnType<typeof vi.fn>;
const userFindFirst = prisma.user.findFirst as unknown as ReturnType<typeof vi.fn>;
const userUpsert = prisma.user.upsert as unknown as ReturnType<typeof vi.fn>;

type OtpRecord = {
  id: string;
  phone: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  consumedAt: Date | null;
};

let otpRecord: OtpRecord;

beforeEach(() => {
  vi.clearAllMocks();
  otpProvider.verify = undefined;
  resetRateLimiterForTests();
  otpRecord = {
    id: "otp-1",
    phone: "9876543210",
    codeHash: "",
    expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    attempts: 0,
    consumedAt: null,
  };
  otpFindFirst.mockImplementation(async () => otpRecord);
  otpUpdate.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => {
    if (data.consumedAt) otpRecord.consumedAt = data.consumedAt as Date;
    const attempts = data.attempts as { increment: number } | undefined;
    if (attempts) otpRecord.attempts += attempts.increment;
    return otpRecord;
  });
  userUpsert.mockImplementation(async () => ({ id: "user-1", role: "CUSTOMER" }));
});

async function sendAndCaptureCode(): Promise<string> {
  await sendOtp("+91 98765 43210", "1.2.3.4");
  expect(getOtpProvider()).toBe(otpProvider);
  return otpProvider.send.mock.calls[0][1] as string;
}

describe("OTP authentication", () => {
  it("normalizes the phone and sends a hashed code", async () => {
    const code = await sendAndCaptureCode();
    const created = otpCreate.mock.calls[0][0] as {
      data: { phone: string; codeHash: string };
    };

    expect(created.data.phone).toBe("9876543210");
    expect(created.data.codeHash).toBe(hashOtp("9876543210", code));
  });

  it("verifies a code once and merges the guest wishlist", async () => {
    const code = await sendAndCaptureCode();
    otpRecord.codeHash = hashOtp("9876543210", code);

    const result = await verifyOtp({
      phone: "9876543210",
      code,
      ip: "1.2.3.4",
      wishlistProductIds: ["product-1"],
    });

    expect(result.token).toBe("session-token");
    expect(otpRecord.consumedAt).toBeInstanceOf(Date);
    expect(mergeWishlist).toHaveBeenCalledWith(expect.anything(), expect.any(String), [
      "product-1",
    ]);

    await expect(verifyOtp({ phone: "9876543210", code, ip: "1.2.3.4" })).rejects.toMatchObject({
      status: 400,
    });
  });

  it("counts wrong attempts and still accepts the correct code", async () => {
    const code = await sendAndCaptureCode();
    otpRecord.codeHash = hashOtp("9876543210", code);
    const wrongCode = code === "000000" ? "111111" : "000000";

    await expect(
      verifyOtp({ phone: "9876543210", code: wrongCode, ip: "1.2.3.4" }),
    ).rejects.toMatchObject({ status: 400 });
    expect(otpRecord.attempts).toBe(1);

    await expect(verifyOtp({ phone: "9876543210", code, ip: "1.2.3.4" })).resolves.toMatchObject({
      token: "session-token",
    });
  });
});

describe("admin login", () => {
  it("accepts valid admin credentials", async () => {
    vi.mocked(bcrypt.compare).mockResolvedValue(true as never);
    userFindFirst.mockResolvedValue({
      id: "admin-1",
      role: "ADMIN",
      email: "owner@example.com",
    });

    const result = await loginAdmin("OWNER@example.com", "password", "1.2.3.4");

    expect(prisma.user.findFirst).toHaveBeenCalledWith({
      where: { email: "owner@example.com", role: "ADMIN" },
    });
    expect(result.token).toBe("session-token");
  });

  it("rejects unknown or non-admin users", async () => {
    vi.mocked(bcrypt.compare).mockResolvedValue(false as never);
    userFindFirst.mockResolvedValue(null);

    await expect(loginAdmin("owner@example.com", "wrong", "1.2.3.4")).rejects.toMatchObject({
      status: 401,
    });
  });
});
