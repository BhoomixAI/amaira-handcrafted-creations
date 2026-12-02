import { z } from "zod";

export const idParamSchema = z.string().trim().min(1).max(64);

export const orderNumberParamSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^AHC-\d{4,}$/, "Enter a valid order number");

export const customRequestNumberSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^CR-\d{2,}$/, "Enter a valid request number");

export const addressSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(8).max(15),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional(),
  landmark: z.string().trim().max(120).optional(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  isDefault: z.boolean().default(false),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional(),
  imageUrl: z.string().trim().url().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const variantSchema = z.object({
  name: z.string().trim().min(1).max(100),
  colour: z.string().trim().max(60).optional(),
  size: z.string().trim().max(60).optional(),
  sku: z.string().trim().max(80).optional(),
  priceOverridePaise: z.number().int().min(0).nullable().optional(),
  stock: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().max(150).optional(),
  description: z.string().trim().min(5).max(5000),
  categoryId: z.string().trim().min(1),
  basePricePaise: z.number().int().min(0),
  compareAtPricePaise: z.number().int().min(0).nullable().optional(),
  isHandmade: z.boolean().default(true),
  isCustomisable: z.boolean().default(false),
  prepTime: z.string().trim().max(120).optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isBestseller: z.boolean().default(false),
  tags: z.array(z.string().trim().min(1).max(40)).max(30).default([]),
  images: z.array(z.string().trim().url()).max(20).default([]),
  variants: z.array(variantSchema).max(50).default([]),
});

export const productUpdateSchema = productSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");

export const productImageSchema = z.object({
  url: z.string().trim().url(),
  alt: z.string().trim().max(160).optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export const productImageUpdateSchema = z
  .object({
    alt: z.string().trim().max(160).optional(),
    sortOrder: z.number().int().min(0).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");

export const orderStatusSchema = z.enum([
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "READY_TO_SHIP",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
]);

export const orderStatusUpdateSchema = z.object({
  status: orderStatusSchema,
  note: z.string().trim().max(500).optional(),
});

export const cancelActionSchema = z.object({
  action: z.enum(["approve", "decline"]),
  note: z.string().trim().max(500).optional(),
});

export const customRequestStatusSchema = z.enum([
  "NEW",
  "QUOTED",
  "ACCEPTED",
  "IN_PROGRESS",
  "DONE",
  "DECLINED",
]);

export const customRequestUpdateSchema = z
  .object({
    status: customRequestStatusSchema.optional(),
    quotedPricePaise: z.number().int().min(0).nullable().optional(),
    ownerNotes: z.string().trim().max(2000).optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(30),
  description: z.string().trim().max(500).optional(),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.number().int().min(0),
  minOrderValuePaise: z.number().int().min(0).default(0),
  maxDiscountPaise: z.number().int().min(0).nullable().optional(),
  startsAt: z.coerce.date().nullable().optional(),
  endsAt: z.coerce.date().nullable().optional(),
  usageLimit: z.number().int().min(1).nullable().optional(),
  perCustomerLimit: z.number().int().min(1).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const couponUpdateSchema = couponSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");

export const reviewUpdateSchema = z
  .object({ isPublished: z.boolean() })
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");

export const settingsSchema = z
  .object({
    porterSameDayFee: z.number().int().min(0).optional(),
    standardFee: z.number().int().min(0).optional(),
    freeStandardDeliveryAbove: z.number().int().min(0).optional(),
    porterAllowedPincodePrefixes: z
      .array(z.string().regex(/^\d{1,6}$/))
      .max(50)
      .optional(),
    codEnabled: z.boolean().optional(),
    codMaxOrderValue: z.number().int().min(0).nullable().optional(),
    razorpayEnabled: z.boolean().optional(),
    autoCancelUnpaidAfterMinutes: z.number().int().min(1).optional(),
    shopName: z.string().trim().min(2).max(120).optional(),
    shopPhone: z.string().trim().max(30).nullable().optional(),
    whatsappNumber: z.string().trim().max(30).nullable().optional(),
    shopEmail: z
      .union([z.string().trim().toLowerCase().email().max(200), z.literal("")])
      .optional(),
    instagramUrl: z.union([z.string().trim().url().max(300), z.literal("")]).optional(),
    addressText: z.string().trim().max(1000).nullable().optional(),
    founderStory: z.string().trim().max(5000).nullable().optional(),
    shippingPolicy: z.string().trim().max(10000).nullable().optional(),
    returnsPolicy: z.string().trim().max(10000).nullable().optional(),
    cancellationPolicy: z.string().trim().max(10000).nullable().optional(),
    featuredCouponCode: z
      .union([
        z
          .string()
          .trim()
          .regex(/^[A-Z0-9_-]{3,30}$/),
        z.literal(""),
      ])
      .nullable()
      .optional(),
  })
  .refine((value) => Object.keys(value).length > 0, "No changes supplied");
