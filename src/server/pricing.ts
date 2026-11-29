import { percentDiscountPaise } from "./money";

export type CouponPricing = {
  type: "PERCENT" | "FLAT";
  value: number;
  maxDiscountPaise?: number | null;
};

export type DeliveryPricingSettings = {
  standardFeePaise: number;
  porterSameDayFeePaise: number;
  freeStandardAbovePaise: number;
};

export type DeliveryMethod = "STANDARD" | "PORTER_SAME_DAY";

export function canUsePorterSameDay(pincode: string, prefixes: string[]): boolean {
  return /^\d{6}$/.test(pincode) && prefixes.some((prefix) => pincode.startsWith(prefix));
}

export function couponDiscountPaise(
  coupon: CouponPricing | null | undefined,
  subtotalPaise: number,
): number {
  if (!coupon || subtotalPaise <= 0) return 0;

  const raw =
    coupon.type === "PERCENT"
      ? percentDiscountPaise(subtotalPaise, coupon.value, coupon.maxDiscountPaise)
      : coupon.value;

  return Math.max(0, Math.min(raw, subtotalPaise));
}

export function deliveryFeePaise(
  method: DeliveryMethod,
  subtotalPaise: number,
  settings: DeliveryPricingSettings,
): number {
  if (method === "PORTER_SAME_DAY") return settings.porterSameDayFeePaise;
  if (subtotalPaise >= settings.freeStandardAbovePaise && settings.freeStandardAbovePaise > 0)
    return 0;
  return settings.standardFeePaise;
}

export function calculatePricing(input: {
  subtotalPaise: number;
  coupon?: CouponPricing | null;
  deliveryMethod: DeliveryMethod;
  settings: DeliveryPricingSettings;
}): {
  subtotalPaise: number;
  discountPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
} {
  const discountPaise = couponDiscountPaise(input.coupon, input.subtotalPaise);
  const fee = deliveryFeePaise(input.deliveryMethod, input.subtotalPaise, input.settings);

  return {
    subtotalPaise: input.subtotalPaise,
    discountPaise,
    deliveryFeePaise: fee,
    totalPaise: Math.max(0, input.subtotalPaise - discountPaise) + fee,
  };
}
