import { describe, expect, it } from "vitest";
import { calculatePricing, canUsePorterSameDay, couponDiscountPaise } from "./pricing";

const settings = {
  standardFeePaise: 6000,
  porterSameDayFeePaise: 9900,
  freeStandardAbovePaise: 99900,
};

describe("pricing", () => {
  it("applies percent and flat coupons with caps", () => {
    expect(couponDiscountPaise({ type: "PERCENT", value: 1000 }, 50000)).toBe(5000);
    expect(
      couponDiscountPaise({ type: "PERCENT", value: 1000, maxDiscountPaise: 3000 }, 50000),
    ).toBe(3000);
    expect(couponDiscountPaise({ type: "FLAT", value: 15000 }, 50000)).toBe(15000);
    expect(couponDiscountPaise({ type: "FLAT", value: 15000 }, 5000)).toBe(5000);
  });

  it("applies only one coupon and calculates totals server-side", () => {
    const result = calculatePricing({
      subtotalPaise: 50000,
      coupon: { type: "PERCENT", value: 1000 },
      deliveryMethod: "STANDARD",
      settings,
    });

    expect(result).toEqual({
      subtotalPaise: 50000,
      discountPaise: 5000,
      deliveryFeePaise: 6000,
      totalPaise: 51000,
    });
  });

  it("makes standard delivery free above the configured threshold", () => {
    expect(
      calculatePricing({
        subtotalPaise: 100000,
        deliveryMethod: "STANDARD",
        settings,
      }).deliveryFeePaise,
    ).toBe(0);
  });

  it("keeps Porter fees fixed and checks PIN prefixes", () => {
    expect(
      calculatePricing({
        subtotalPaise: 200000,
        deliveryMethod: "PORTER_SAME_DAY",
        settings,
      }).deliveryFeePaise,
    ).toBe(9900);
    expect(canUsePorterSameDay("110001", ["11"])).toBe(true);
    expect(canUsePorterSameDay("400001", ["11"])).toBe(false);
    expect(canUsePorterSameDay("123", ["11"])).toBe(false);
  });
});
