import { describe, expect, it } from "vitest";
import { canTransitionOrderStatus, orderEtag } from "./orders";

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
});
