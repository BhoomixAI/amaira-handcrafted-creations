import { describe, expect, it } from "vitest";
import {
  canTransitionOrderStatus,
  orderEtag,
  serializeOrder,
  serializeOrderForOwner,
} from "./orders";

describe("order status transitions", () => {
  it("allows forward progress and cancellation only before shipping", () => {
    expect(canTransitionOrderStatus("ORDER_PLACED", "ORDER_CONFIRMED")).toBe(true);
    expect(canTransitionOrderStatus("ORDER_CONFIRMED", "PROCESSING")).toBe(true);
    expect(canTransitionOrderStatus("PROCESSING", "READY_TO_SHIP")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "OUT_FOR_DELIVERY")).toBe(true);
    expect(canTransitionOrderStatus("OUT_FOR_DELIVERY", "DELIVERED")).toBe(true);
    expect(canTransitionOrderStatus("ORDER_PLACED", "CANCELLED")).toBe(true);
    expect(canTransitionOrderStatus("SHIPPED", "CANCELLED")).toBe(false);
    expect(canTransitionOrderStatus("DELIVERED", "PROCESSING")).toBe(false);
    expect(canTransitionOrderStatus("CANCELLED", "ORDER_PLACED")).toBe(false);
  });

  it("builds ETags from order update timestamps", () => {
    const date = new Date("2026-11-29T10:00:00.000Z");
    expect(orderEtag({ updatedAt: date })).toBe(`"${date.getTime()}"`);
  });

  it("exposes customer details only in owner-facing order serialisation", () => {
    const order = {
      id: "order-1",
      orderNumber: "AHC-1045",
      guestName: "Demo Customer",
      guestPhone: "9876543210",
      guestEmail: "demo@example.com",
      userId: "user-1",
      status: "ORDER_PLACED",
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      deliveryMethod: "PORTER_SAME_DAY",
      deliveryPreference: null,
      deliveryNotes: null,
      specialInstructions: null,
      referenceImageUrl: null,
      shippingAddress: { name: "Demo Customer" },
      subtotal: 49900,
      discount: 0,
      deliveryFee: 9900,
      total: 59800,
      couponCode: null,
      refundRequested: false,
      cancelRequestedAt: null,
      placedAt: new Date("2026-11-29T10:00:00.000Z"),
      updatedAt: new Date("2026-11-29T10:00:00.000Z"),
      items: [],
      statusHistory: [],
      payments: [],
    } as never;

    expect(serializeOrder(order)).not.toHaveProperty("customer");
    expect(serializeOrderForOwner(order)).toMatchObject({
      customer: { name: "Demo Customer", phone: "9876543210" },
      userId: "user-1",
    });
  });
});
