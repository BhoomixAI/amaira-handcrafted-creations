import { prisma } from "../../db";
import { conflict, validationError } from "../../http/errors";
import { notifyOrderStatusChanged, notifyRefundProcessed } from "../../notifications/events";
import { createRazorpayRefund } from "../../payments/razorpay";
import {
  canTransitionOrderStatus,
  cancelOrder,
  getOrderByNumber,
  serializeOrderForOwner,
} from "../orders";

export async function listOrders(
  page: number,
  limit: number,
  filters: { status?: string; paymentStatus?: string; q?: string },
) {
  const where = {
    ...(filters.status ? { status: filters.status as never } : {}),
    ...(filters.paymentStatus ? { paymentStatus: filters.paymentStatus as never } : {}),
    ...(filters.q
      ? {
          OR: [
            { orderNumber: { contains: filters.q, mode: "insensitive" as const } },
            { guestPhone: { contains: filters.q } },
            { guestName: { contains: filters.q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { placedAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: "asc" } },
        payments: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return { orders: orders.map(serializeOrderForOwner), total };
}

export async function updateOrderStatus(
  orderNumber: string,
  status: string,
  actorId: string,
  note?: string,
) {
  const order = await getOrderByNumber(orderNumber);

  if (status === "CANCELLED") {
    await prisma.$transaction((tx) =>
      cancelOrder(tx, order.id, note ?? "Cancelled by owner", actorId),
    );
    const updated = await getOrderByNumber(orderNumber);
    notifyOrderStatusChanged({
      customerPhone: updated.guestPhone,
      orderNumber: updated.orderNumber,
      status: "CANCELLED",
    });
    return serializeOrderForOwner(updated);
  }

  if (!canTransitionOrderStatus(order.status, status)) {
    throw conflict(`Cannot change status from ${order.status} to ${status}`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: order.id }, data: { status: status as never } });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status as never,
        toStatus: status as never,
        changedBy: actorId,
        note: note ?? null,
      },
    });
  });

  const updated = await getOrderByNumber(orderNumber);
  notifyOrderStatusChanged({
    customerPhone: updated.guestPhone,
    orderNumber: updated.orderNumber,
    status,
  });
  return serializeOrderForOwner(updated);
}

export async function markCodPaid(orderNumber: string) {
  const order = await getOrderByNumber(orderNumber);
  if (order.paymentMethod !== "COD") throw validationError("Only COD orders can be marked paid");

  await prisma.order.update({
    where: { id: order.id },
    data: { paymentStatus: "PAID" },
  });
  return serializeOrderForOwner(await getOrderByNumber(orderNumber));
}

export async function approveCancellation(orderNumber: string, actorId: string) {
  const order = await getOrderByNumber(orderNumber);
  if (!order.cancelRequestedAt) throw conflict("No cancellation request is pending");

  await prisma.$transaction((tx) => cancelOrder(tx, order.id, "Cancellation approved", actorId));
  return serializeOrderForOwner(await getOrderByNumber(orderNumber));
}

export async function declineCancellation(orderNumber: string, actorId: string, note?: string) {
  const order = await getOrderByNumber(orderNumber);
  if (!order.cancelRequestedAt) throw conflict("No cancellation request is pending");

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id: order.id },
      data: { cancelRequestedAt: null, cancelReason: null },
    });
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status as never,
        toStatus: order.status as never,
        changedBy: actorId,
        note: note ?? "Cancellation declined",
      },
    });
  });
  return serializeOrderForOwner(await getOrderByNumber(orderNumber));
}

export async function recordRefund(orderNumber: string, actorId: string) {
  const order = await getOrderByNumber(orderNumber);
  if (!order.refundRequested) throw conflict("This order is not pending a refund");

  const payment =
    order.payments.find((p) => p.status === "PAID" && p.razorpayPaymentId) ??
    order.payments.find((p) => p.status === "PAID") ??
    order.payments[0];
  if (!payment) throw conflict("No payment record found for this order");

  // Idempotent: already refunded or refund in progress
  if (payment.refundStatus === "REFUNDED" || order.paymentStatus === "REFUNDED") {
    return serializeOrderForOwner(await getOrderByNumber(orderNumber));
  }
  if (payment.refundStatus === "PENDING" && payment.refundId) {
    return serializeOrderForOwner(await getOrderByNumber(orderNumber));
  }

  // COD: manual refund recording
  if (order.paymentMethod === "COD") {
    if (order.paymentStatus !== "PAID") throw conflict("COD order is not paid");
    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: order.id }, data: { paymentStatus: "REFUNDED" } });
      await tx.payment.updateMany({
        where: { orderId: order.id },
        data: { refundStatus: "REFUNDED" },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status as never,
          toStatus: order.status as never,
          changedBy: actorId,
          note: "COD refund recorded by owner",
        },
      });
    });
    return serializeOrderForOwner(await getOrderByNumber(orderNumber));
  }

  // Razorpay: call Refunds API
  if (order.paymentMethod !== "RAZORPAY" || order.paymentStatus !== "PAID") {
    throw conflict("This order is not eligible for a Razorpay refund");
  }
  if (!payment.razorpayPaymentId) throw conflict("Missing Razorpay payment ID");

  const refund = await createRazorpayRefund(payment.razorpayPaymentId, payment.amount);
  const refundStatus = refund.status === "processed" ? "REFUNDED" : "PENDING";

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { refundId: refund.id, refundStatus },
    });
    if (refundStatus === "REFUNDED") {
      await tx.order.update({ where: { id: order.id }, data: { paymentStatus: "REFUNDED" } });
    }
    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status as never,
        toStatus: order.status as never,
        changedBy: actorId,
        note:
          refundStatus === "REFUNDED"
            ? `Razorpay refund processed (${refund.id})`
            : `Razorpay refund initiated (${refund.id})`,
      },
    });
  });

  const updated = await getOrderByNumber(orderNumber);
  if (refundStatus === "REFUNDED") {
    notifyRefundProcessed({ customerPhone: updated.guestPhone, orderNumber: updated.orderNumber });
  }
  return serializeOrderForOwner(updated);
}

export async function getAdminOrder(orderNumber: string) {
  return serializeOrderForOwner(await getOrderByNumber(orderNumber));
}
