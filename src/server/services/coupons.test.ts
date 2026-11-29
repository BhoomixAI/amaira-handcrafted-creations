import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../db", () => ({
  prisma: {
    coupon: { findUnique: vi.fn() },
    couponUsage: { count: vi.fn() },
  },
}));

import { prisma } from "../db";
import { validateCouponCode } from "./coupons";

const couponFind = prisma.coupon.findUnique as unknown as ReturnType<typeof vi.fn>;
const usageCount = prisma.couponUsage.count as unknown as ReturnType<typeof vi.fn>;

const baseCoupon = {
  id: "coupon-1",
  code: "HAPPY10",
  description: null,
  type: "PERCENT",
  value: 1000,
  minOrderValue: 0,
  maxDiscountPaise: null,
  startsAt: null,
  endsAt: null,
  usageLimit: null,
  perCustomerLimit: null,
  isActive: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  couponFind.mockResolvedValue({ ...baseCoupon });
  usageCount.mockResolvedValue(0);
});

describe("coupon validation", () => {
  it("validates codes case-insensitively and computes the discount", async () => {
    const coupon = await validateCouponCode(" happy10 ", 50000);
    expect(coupon.code).toBe("HAPPY10");
    expect(coupon.discountPaise).toBe(5000);
  });

  it("rejects inactive, expired and below-threshold coupons", async () => {
    couponFind.mockResolvedValueOnce({ ...baseCoupon, isActive: false });
    await expect(validateCouponCode("HAPPY10", 50000)).rejects.toMatchObject({ status: 400 });

    couponFind.mockResolvedValueOnce({ ...baseCoupon, endsAt: new Date(Date.now() - 1000) });
    await expect(validateCouponCode("HAPPY10", 50000)).rejects.toMatchObject({ status: 400 });

    couponFind.mockResolvedValueOnce({ ...baseCoupon, minOrderValue: 100000 });
    await expect(validateCouponCode("HAPPY10", 50000)).rejects.toMatchObject({ status: 400 });
  });

  it("enforces global and per-customer usage limits", async () => {
    couponFind.mockResolvedValue({ ...baseCoupon, usageLimit: 5 });
    usageCount.mockResolvedValue(5);
    await expect(validateCouponCode("HAPPY10", 50000)).rejects.toMatchObject({ status: 400 });

    couponFind.mockResolvedValue({ ...baseCoupon, usageLimit: null, perCustomerLimit: 1 });
    usageCount.mockResolvedValue(0);
    await expect(validateCouponCode("HAPPY10", 50000)).rejects.toMatchObject({ status: 400 });

    usageCount.mockResolvedValue(1);
    await expect(validateCouponCode("HAPPY10", 50000, "user-1")).rejects.toMatchObject({
      status: 400,
    });
  });
});
