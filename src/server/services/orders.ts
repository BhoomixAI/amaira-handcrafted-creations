import { Prisma } from "../../generated/prisma/client";
import { getEnv } from "../env";
import { conflict, internalError, notFound, validationError } from "../http/errors";
import { createRazorpayOrder } from "../payments/razorpay";
import { calculatePricing, canUsePorterSameDay } from "../pricing";
import { normalisePhone } from "../validation";
import { prisma } from "../db";
import { notifyOrderPlaced, notifyRefundProcessed } from "../notifications/events";
import { resolveCartCoupon } from "./coupons";
import { getStoreSettings } from "./settings";

const ALLOWED_ORDER_TRANSITIONS: Record<string, string[]> = {
  ORDER_PLACED: ["ORDER_CONFIRMED", "CANCELLED"],
  ORDER_CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["READY_TO_SHIP", "CANCELLED"],
  READY_TO_SHIP: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransitionOrderStatus(from: string, to: string): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  ORDER_PLACED: "Order Placed",
  ORDER_CONFIRMED: "Order Confirmed",
  PROCESSING: "Processing",
  READY_TO_SHIP: "Ready to Ship",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export type CheckoutInput = {
  cartId: string;
  userId?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: {
    line1: string;
    line2?: string;
    landmark?: string;
    city: string;
    state: string;
    pincode: string;
  };
  deliveryMethod: "STANDARD" | "PORTER_SAME_DAY";
  deliveryPreference?: string;
  deliveryNotes?: string;
  specialInstructions?: string;
  referenceImageUrl?: string;
  paymentMethod: "RAZORPAY" | "COD";
  couponCode?: string | null;
};

async function loadOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: { orderBy: { createdAt: "asc" } },
      statusHistory: { orderBy: { createdAt: "asc" } },
      payments: { orderBy: { createdAt: "desc" } },
    },
  });
}

type LoadedOrder = NonNullable<Awaited<ReturnType<typeof loadOrderByNumber>>>;

export function serializeOrder(order: LoadedOrder) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    statusLabel: ORDER_STATUS_LABELS[order.status] ?? order.status,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    deliveryMethod: order.deliveryMethod,
    deliveryPreference: order.deliveryPreference,
    deliveryNotes: order.deliveryNotes,
    specialInstructions: order.specialInstructions,
    referenceImageUrl: order.referenceImageUrl,
    shippingAddress: order.shippingAddress,
    subtotalPaise: order.subtotal,
    discountPaise: order.discount,
    deliveryFeePaise: order.deliveryFee,
    totalPaise: order.total,
    couponCode: order.couponCode,
    refundRequested: order.refundRequested,
    cancelRequestedAt: order.cancelRequestedAt,
    placedAt: order.placedAt,
    updatedAt: order.updatedAt,
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      productName: item.productName,
      variantName: item.variantName,
      unitPricePaise: item.unitPrice,
      quantity: item.quantity,
      lineTotalPaise: item.lineTotal,
    })),
    statusHistory: order.statusHistory.map((entry) => ({
      fromStatus: entry.fromStatus,
      toStatus: entry.toStatus,
      toLabel: ORDER_STATUS_LABELS[entry.toStatus] ?? entry.toStatus,
      note: entry.note,
      createdAt: entry.createdAt,
    })),
    canRequestCancellation:
      (order.status === "ORDER_PLACED" || order.status === "ORDER_CONFIRMED") &&
      order.cancelRequestedAt === null,
  };
}

export function serializeOrderForOwner(order: LoadedOrder) {
  const latestPayment = order.payments[0];
  return {
    ...serializeOrder(order),
    refundId: latestPayment?.refundId ?? null,
    refundStatus: latestPayment?.refundStatus ?? null,
    customer: {
      name: order.guestName,
      phone: order.guestPhone,
      email: order.guestEmail,
    },
    userId: order.userId,
  };
}

export async function getOrderByNumber(orderNumber: string) {
  const order = await loadOrderByNumber(orderNumber.trim().toUpperCase());
  if (!order) throw notFound("Order not found");
  return order;
}

export async function getOwnedOrder(userId: string, orderNumber: string) {
  const order = await loadOrderByNumber(orderNumber.trim().toUpperCase());
  if (!order || order.userId !== userId) throw notFound("Order not found");
  return serializeOrderForOwner(order);
}

export async function listUserOrders(userId: string, page: number, limit: number) {
  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return { orders: orders.map(serializeOrderForOwner), total };
}

export async function createOrder(input: CheckoutInput): Promise<{
  order: ReturnType<typeof serializeOrder>;
  payment?: { razorpayOrderId: string; amount: number; currency: string; keyId?: string };
  clamped: boolean;
}> {
  const phone = normalisePhone(input.customerPhone);
  if (!phone) throw validationError("Enter a valid customer phone number");

  const outcome = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { id: input.cartId },
      include: { items: { include: { variant: { include: { product: true } } } } },
    });
    if (!cart || cart.items.length === 0) throw validationError("Cart is empty");

    const settings = await getStoreSettings(tx);
    if (input.deliveryMethod === "PORTER_SAME_DAY") {
      const allowed = canUsePorterSameDay(
        input.address.pincode,
        settings.porterAllowedPincodePrefixes,
      );
      if (!allowed) throw validationError("Same-day delivery is not available for this PIN code");
    }
    if (input.paymentMethod === "COD" && !settings.codEnabled) {
      throw validationError("Cash on delivery is not available");
    }
    if (input.paymentMethod === "RAZORPAY" && !settings.razorpayEnabled) {
      throw validationError("Online payments are not available");
    }

    let subtotal = 0;
    let clamped = false;
    const orderItems: Array<{
      productId: string;
      variantId: string;
      productName: string;
      variantName: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];
    const stockUpdates: Array<{ id: string; quantity: number }> = [];

    for (const item of cart.items) {
      const variant = item.variant;
      if (!variant.isActive || !variant.product.isActive) {
        throw validationError("An item in your cart is no longer available");
      }
      const quantity = Math.min(item.quantity, variant.stock);
      if (quantity <= 0) throw validationError("An item in your cart is out of stock");
      if (quantity !== item.quantity) clamped = true;

      const unitPrice = variant.priceOverride ?? variant.product.basePrice;
      const lineTotal = unitPrice * quantity;
      subtotal += lineTotal;
      orderItems.push({
        productId: variant.productId,
        variantId: variant.id,
        productName: variant.product.name,
        variantName: variant.name,
        unitPrice,
        quantity,
        lineTotal,
      });
      stockUpdates.push({ id: variant.id, quantity });
    }

    const coupon = await resolveCartCoupon(
      input.couponCode ?? cart.couponCode,
      subtotal,
      input.userId,
      tx,
    );
    const pricing = calculatePricing({
      subtotalPaise: subtotal,
      coupon,
      deliveryMethod: input.deliveryMethod,
      settings: {
        standardFeePaise: settings.standardFee,
        porterSameDayFeePaise: settings.porterSameDayFee,
        freeStandardAbovePaise: settings.freeStandardDeliveryAbove,
      },
    });

    if (
      input.paymentMethod === "COD" &&
      settings.codMaxOrderValue !== null &&
      pricing.totalPaise > settings.codMaxOrderValue
    ) {
      throw validationError("Cash on delivery is not available for this order value");
    }

    const sequence = await tx.orderNumberSequence.update({
      where: { id: 1 },
      data: { nextValue: { increment: 1 } },
    });
    const orderNumber = `AHC-${sequence.nextValue - 1}`;

    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId ?? null,
        guestName: input.customerName,
        guestPhone: phone,
        guestEmail: input.customerEmail ?? null,
        shippingAddress: input.address,
        deliveryMethod: input.deliveryMethod,
        deliveryPreference: input.deliveryPreference ?? null,
        deliveryNotes: input.deliveryNotes ?? null,
        specialInstructions: input.specialInstructions ?? null,
        referenceImageUrl: input.referenceImageUrl ?? null,
        subtotal,
        discount: pricing.discountPaise,
        deliveryFee: pricing.deliveryFeePaise,
        total: pricing.totalPaise,
        couponCode: coupon?.code ?? null,
        paymentMethod: input.paymentMethod,
        paymentStatus: "PENDING",
        status: "ORDER_PLACED",
        items: { create: orderItems },
        statusHistory: {
          create: {
            toStatus: "ORDER_PLACED",
            changedBy: input.userId ?? null,
            note: "Order placed",
          },
        },
      },
    });

    if (coupon) {
      await tx.couponUsage.create({
        data: { couponId: coupon.id, orderId: order.id, userId: input.userId ?? null },
      });
    }

    for (const update of stockUpdates) {
      const result = await tx.productVariant.updateMany({
        where: { id: update.id, stock: { gte: update.quantity } },
        data: { stock: { decrement: update.quantity } },
      });
      if (result.count !== 1) throw conflict("Stock changed while placing the order");
    }

    await tx.cart.delete({ where: { id: cart.id } });
    return {
      orderId: order.id,
      orderNumber,
      total: pricing.totalPaise,
      clamped,
      ownerPhone: settings.shopPhone,
    };
  });

  let payment:
    { razorpayOrderId: string; amount: number; currency: string; keyId?: string } | undefined;
  if (input.paymentMethod === "RAZORPAY") {
    const razorpayOrder = await createRazorpayOrder(outcome.total, outcome.orderNumber);
    await prisma.payment.create({
      data: {
        orderId: outcome.orderId,
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        status: "PENDING",
      },
    });
    payment = {
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: getEnv().RAZORPAY_KEY_ID,
    };
  }

  const order = await getOrderByNumber(outcome.orderNumber);
  notifyOrderPlaced({
    customerPhone: phone,
    ownerPhone: outcome.ownerPhone,
    orderNumber: outcome.orderNumber,
    totalPaise: outcome.total,
  });
  return { order: serializeOrder(order), payment, clamped: outcome.clamped };
}

export async function getTrackableOrder(orderNumber: string, phone: string) {
  const normalized = normalisePhone(phone);
  const order = await loadOrderByNumber(orderNumber.trim().toUpperCase());
  if (!order || !normalized || normalisePhone(order.guestPhone) !== normalized) {
    throw notFound("Order not found");
  }
  return serializeOrder(order);
}

export async function requestCancellation(orderNumber: string, phone: string, reason: string) {
  const normalized = normalisePhone(phone);
  const order = await loadOrderByNumber(orderNumber.trim().toUpperCase());
  if (!order || !normalized || normalisePhone(order.guestPhone) !== normalized) {
    throw notFound("Order not found");
  }
  if (
    (order.status !== "ORDER_PLACED" && order.status !== "ORDER_CONFIRMED") ||
    order.cancelRequestedAt
  ) {
    throw conflict("Cancellation is no longer available for this order");
  }

  const updated = await prisma.order.update({
    where: { id: order.id },
    data: { cancelRequestedAt: new Date(), cancelReason: reason },
  });
  return serializeOrder({ ...order, ...updated });
}

export async function cancelOrder(
  tx: Prisma.TransactionClient,
  orderId: string,
  note: string,
  actorId?: string | null,
): Promise<void> {
  const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) throw notFound("Order not found");
  if (order.status === "CANCELLED") return;
  if (
    order.status === "DELIVERED" ||
    order.status === "SHIPPED" ||
    order.status === "OUT_FOR_DELIVERY"
  ) {
    throw conflict("This order can no longer be cancelled");
  }

  await tx.order.update({
    where: { id: order.id },
    data: {
      status: "CANCELLED",
      cancelReason: note,
      refundRequested:
        order.paymentStatus === "PAID" && order.paymentMethod === "RAZORPAY"
          ? true
          : order.refundRequested,
    },
  });
  await tx.orderStatusHistory.create({
    data: {
      orderId: order.id,
      fromStatus: order.status,
      toStatus: "CANCELLED",
      changedBy: actorId ?? null,
      note,
    },
  });

  for (const item of order.items) {
    if (!item.variantId) continue;
    await tx.productVariant.update({
      where: { id: item.variantId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

export async function markPaymentPaid(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature?: string;
  rawEvent?: Prisma.InputJsonValue;
}): Promise<void> {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: input.razorpayOrderId },
  });
  if (!payment) throw notFound("Payment not found");

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: payment.orderId } });
    if (!order || order.total !== payment.amount) {
      throw validationError("Payment amount does not match the order");
    }

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        razorpayPaymentId: input.razorpayPaymentId,
        razorpaySignature: input.signature ?? null,
        status: "PAID",
        rawWebhookEvent: input.rawEvent,
      },
    });
    await tx.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: "PAID" },
    });
  });
}

export async function markPaymentFailed(razorpayOrderId: string, rawEvent?: Prisma.InputJsonValue) {
  const payment = await prisma.payment.findUnique({ where: { razorpayOrderId } });
  if (!payment) return;

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", rawWebhookEvent: rawEvent },
    });
    await tx.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: "FAILED" },
    });
  });
}

export async function markRefundProcessed(input: {
  razorpayPaymentId: string;
  refundId: string;
  rawEvent?: Prisma.InputJsonValue;
}): Promise<void> {
  const payment = await prisma.payment.findFirst({
    where: { razorpayPaymentId: input.razorpayPaymentId },
    include: { order: { select: { orderNumber: true, guestPhone: true } } },
  });
  if (!payment) return;

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { refundId: input.refundId, refundStatus: "REFUNDED", rawWebhookEvent: input.rawEvent },
    });
    await tx.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: "REFUNDED" },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: payment.orderId,
        toStatus: "CANCELLED",
        note: `Razorpay refund processed (${input.refundId})`,
      },
    });
  });

  notifyRefundProcessed({
    customerPhone: payment.order.guestPhone,
    orderNumber: payment.order.orderNumber,
  });
}

export async function markRefundFailed(input: {
  razorpayPaymentId: string;
  refundId?: string;
  rawEvent?: Prisma.InputJsonValue;
}): Promise<void> {
  const payment = await prisma.payment.findFirst({
    where: { razorpayPaymentId: input.razorpayPaymentId },
  });
  if (!payment) return;

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        refundId: input.refundId ?? payment.refundId,
        refundStatus: "FAILED",
        rawWebhookEvent: input.rawEvent,
      },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: payment.orderId,
        toStatus: "CANCELLED",
        note: `Razorpay refund failed${input.refundId ? ` (${input.refundId})` : ""}`,
      },
    });
  });
}

export async function releaseUnpaidOrders(): Promise<{ cancelled: number }> {
  const settings = await getStoreSettings();
  const cutoff = new Date(Date.now() - settings.autoCancelUnpaidAfterMinutes * 60 * 1000);
  const orders = await prisma.order.findMany({
    where: {
      paymentMethod: "RAZORPAY",
      paymentStatus: "PENDING",
      status: { in: ["ORDER_PLACED", "ORDER_CONFIRMED"] },
      placedAt: { lt: cutoff },
    },
    select: { id: true },
  });

  let cancelled = 0;
  for (const order of orders) {
    await prisma.$transaction((tx) =>
      cancelOrder(tx, order.id, "Auto-cancelled because payment was not received"),
    );
    cancelled += 1;
  }
  return { cancelled };
}

export function orderEtag(order: { updatedAt: Date }): string {
  return `"${order.updatedAt.getTime()}"`;
}

export function requireRazorpayConfigured(): void {
  const env = getEnv();
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET || !env.RAZORPAY_WEBHOOK_SECRET) {
    throw internalError("Online payments are not configured");
  }
}
