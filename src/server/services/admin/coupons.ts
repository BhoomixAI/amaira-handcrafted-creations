import { prisma } from "../../db";
import { notFound, validationError } from "../../http/errors";

export type CouponInput = {
  code: string;
  description?: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrderValuePaise?: number;
  maxDiscountPaise?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  usageLimit?: number | null;
  perCustomerLimit?: number | null;
  isActive?: boolean;
};

function serialiseCoupon(coupon: {
  id: string;
  code: string;
  description: string | null;
  type: string;
  value: number;
  minOrderValue: number;
  maxDiscount: number | null;
  startsAt: Date | null;
  endsAt: Date | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  _count?: { usages: number };
}) {
  return {
    id: coupon.id,
    code: coupon.code,
    description: coupon.description,
    type: coupon.type,
    value: coupon.value,
    minOrderValuePaise: coupon.minOrderValue,
    maxDiscountPaise: coupon.maxDiscount,
    startsAt: coupon.startsAt,
    endsAt: coupon.endsAt,
    usageLimit: coupon.usageLimit,
    perCustomerLimit: coupon.perCustomerLimit,
    isActive: coupon.isActive,
    usageCount: coupon._count?.usages ?? 0,
    createdAt: coupon.createdAt,
    updatedAt: coupon.updatedAt,
  };
}

function validateCouponInput(input: CouponInput) {
  const code = input.code.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) throw validationError("Invalid coupon code");
  if (!Number.isInteger(input.value) || input.value < 0)
    throw validationError("Invalid coupon value");
  if (input.type === "PERCENT" && input.value > 10_000) {
    throw validationError("Percentage coupons cannot exceed 100%");
  }
  if (input.startsAt && input.endsAt && input.startsAt > input.endsAt) {
    throw validationError("Coupon start date must be before its end date");
  }
  return code;
}

export async function listCoupons() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { usages: true } } },
  });
  return coupons.map(serialiseCoupon);
}

export async function createCoupon(input: CouponInput) {
  const code = validateCouponInput(input);
  const coupon = await prisma.coupon.create({
    data: {
      code,
      description: input.description ?? null,
      type: input.type,
      value: input.value,
      minOrderValue: input.minOrderValuePaise ?? 0,
      maxDiscount: input.maxDiscountPaise ?? null,
      startsAt: input.startsAt ?? null,
      endsAt: input.endsAt ?? null,
      usageLimit: input.usageLimit ?? null,
      perCustomerLimit: input.perCustomerLimit ?? null,
      isActive: input.isActive ?? true,
    },
  });
  return serialiseCoupon(coupon);
}

export async function updateCoupon(id: string, input: Partial<CouponInput>) {
  const existing = await prisma.coupon.findUnique({ where: { id } });
  if (!existing) throw notFound("Coupon not found");

  const merged: CouponInput = {
    code: input.code ?? existing.code,
    type: (input.type ?? existing.type) as "PERCENT" | "FLAT",
    value: input.value ?? existing.value,
    description: input.description,
    minOrderValuePaise: input.minOrderValuePaise,
    maxDiscountPaise: input.maxDiscountPaise,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    usageLimit: input.usageLimit,
    perCustomerLimit: input.perCustomerLimit,
    isActive: input.isActive,
  };
  const code = validateCouponInput(merged);

  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      code,
      description: input.description,
      type: input.type,
      value: input.value,
      minOrderValue: input.minOrderValuePaise,
      maxDiscount: input.maxDiscountPaise,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      usageLimit: input.usageLimit,
      perCustomerLimit: input.perCustomerLimit,
      isActive: input.isActive,
    },
  });
  return serialiseCoupon(coupon);
}

export async function deleteCoupon(id: string) {
  await prisma.coupon.delete({ where: { id } });
  return { deleted: true };
}
