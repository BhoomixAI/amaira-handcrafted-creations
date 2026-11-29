import { describe, expect, it } from "vitest";
import {
  addressSchema,
  couponSchema,
  orderStatusUpdateSchema,
  productSchema,
  settingsSchema,
} from "./admin-schemas";

describe("admin request schemas", () => {
  it("accepts a valid product and rejects invalid image URLs", () => {
    const base = {
      name: "Demo bouquet",
      description: "Clearly labelled demo product",
      categoryId: "category-1",
      basePricePaise: 49900,
    };
    expect(productSchema.safeParse(base).success).toBe(true);
    expect(productSchema.safeParse({ ...base, images: ["not-a-url"] }).success).toBe(false);
  });

  it("accepts only known order statuses", () => {
    expect(orderStatusUpdateSchema.safeParse({ status: "READY_TO_SHIP" }).success).toBe(true);
    expect(orderStatusUpdateSchema.safeParse({ status: "SHIPPED_TOMORROW" }).success).toBe(false);
  });

  it("validates addresses and settings", () => {
    expect(
      addressSchema.safeParse({
        name: "Demo Customer",
        phone: "9876543210",
        line1: "12 Demo Street",
        city: "Delhi",
        state: "Delhi",
        pincode: "110001",
      }).success,
    ).toBe(true);
    expect(
      addressSchema.safeParse({
        name: "Demo Customer",
        phone: "9876543210",
        line1: "12 Demo Street",
        city: "Delhi",
        state: "Delhi",
        pincode: "123",
      }).success,
    ).toBe(false);
    expect(settingsSchema.safeParse({ standardFee: -1 }).success).toBe(false);
    expect(settingsSchema.safeParse({ standardFee: 4900 }).success).toBe(true);
  });

  it("validates coupon payloads", () => {
    expect(couponSchema.safeParse({ code: "DEMO10", type: "PERCENT", value: 1000 }).success).toBe(
      true,
    );
    expect(couponSchema.safeParse({ code: "DEMO10", type: "PERCENT", value: 11000 }).success).toBe(
      true,
    );
  });
});
