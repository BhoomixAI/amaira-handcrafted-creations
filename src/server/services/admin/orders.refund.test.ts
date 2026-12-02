import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => {
  const tx = {
    order: { update: vi.fn() },
    payment: { update: vi.fn(), updateMany: vi.fn() },
    orderStatusHistory: { create: vi.fn() },
  };
  return {
    tx,
    prisma: {
      $transaction: vi.fn(async (cb: (t: typeof tx) => unknown) => cb(tx)),
    },
    getOrderByNumber: vi.fn(),
    createRazorpayRefund: vi.fn(),
  };
});

vi.mock("../../db", () => ({ prisma: mocks.prisma }));
vi.mock("../orders", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../orders")>();
  return { ...actual, getOrderByNumber: mocks.getOrderByNumber };
});
vi.mock("../../payments/razorpay", () => ({
  createRazorpayRefund: mocks.createRazorpayRefund,
}));

import { recordRefund } from "./orders";

function makeOrder(overrides: Record<string, unknown> = {}) {
  return {
    id: "o1",
    orderNumber: "AHC-1001",
    status: "CANCELLED",
    paymentMethod: "RAZORPAY",
    paymentStatus: "PAID",
    refundRequested: true,
    guestName: "Test",
    guestPhone: "9999999999",
    guestEmail: null,
    userId: null,
    deliveryMethod: "STANDARD",
    deliveryPreference: null,
    deliveryNotes: null,
    specialInstructions: null,
    referenceImageUrl: null,
    shippingAddress: {},
    subtotal: 10000,
    discount: 0,
    deliveryFee: 0,
    total: 10000,
    couponCode: null,
    cancelRequestedAt: null,
    placedAt: new Date(),
    updatedAt: new Date(),
    items: [],
    statusHistory: [],
    payments: [
      {
        id: "p1",
        razorpayPaymentId: "pay_123",
        amount: 10000,
        status: "PAID",
        refundId: null,
        refundStatus: null,
      },
    ],
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("recordRefund", () => {
  it("initiates razorpay refund and stores pending refund", async () => {
    const order = makeOrder();
    const after = makeOrder({
      payments: [{ ...order.payments[0], refundId: "rfnd_1", refundStatus: "PENDING" }],
    });
    mocks.getOrderByNumber.mockResolvedValueOnce(order).mockResolvedValueOnce(after);
    mocks.createRazorpayRefund.mockResolvedValue({
      id: "rfnd_1",
      status: "pending",
      amount: 10000,
    });

    const result = await recordRefund("AHC-1001", "admin1");

    expect(mocks.createRazorpayRefund).toHaveBeenCalledWith("pay_123", 10000);
    expect(mocks.tx.payment.update).toHaveBeenCalledWith({
      where: { id: "p1" },
      data: { refundId: "rfnd_1", refundStatus: "PENDING" },
    });
    expect(mocks.tx.order.update).not.toHaveBeenCalled();
    expect(result.refundStatus).toBe("PENDING");
  });

  it("is idempotent when refund already pending", async () => {
    mocks.getOrderByNumber.mockResolvedValue(
      makeOrder({
        payments: [
          {
            id: "p1",
            razorpayPaymentId: "pay_123",
            amount: 10000,
            status: "PAID",
            refundId: "rfnd_1",
            refundStatus: "PENDING",
          },
        ],
      }),
    );

    const result = await recordRefund("AHC-1001", "admin1");

    expect(mocks.createRazorpayRefund).not.toHaveBeenCalled();
    expect(result.refundStatus).toBe("PENDING");
  });

  it("picks paid Razorpay payment when failed attempt exists", async () => {
    const order = makeOrder({
      payments: [
        {
          id: "p-failed",
          razorpayPaymentId: "pay_old",
          amount: 10000,
          status: "FAILED",
          refundId: null,
          refundStatus: null,
        },
        {
          id: "p-paid",
          razorpayPaymentId: "pay_ok",
          amount: 10000,
          status: "PAID",
          refundId: null,
          refundStatus: null,
        },
      ],
    });
    const after = makeOrder({
      payments: [
        {
          id: "p-failed",
          razorpayPaymentId: "pay_old",
          amount: 10000,
          status: "FAILED",
          refundId: null,
          refundStatus: null,
        },
        {
          id: "p-paid",
          razorpayPaymentId: "pay_ok",
          amount: 10000,
          status: "PAID",
          refundId: "rfnd_2",
          refundStatus: "PENDING",
        },
      ],
    });
    mocks.getOrderByNumber.mockResolvedValueOnce(order).mockResolvedValueOnce(after);
    mocks.createRazorpayRefund.mockResolvedValue({
      id: "rfnd_2",
      status: "pending",
      amount: 10000,
    });

    await recordRefund("AHC-1001", "admin1");

    expect(mocks.createRazorpayRefund).toHaveBeenCalledWith("pay_ok", 10000);
    expect(mocks.tx.payment.update).toHaveBeenCalledWith({
      where: { id: "p-paid" },
      data: { refundId: "rfnd_2", refundStatus: "PENDING" },
    });
  });

  it("records COD refund manually", async () => {
    const order = makeOrder({
      paymentMethod: "COD",
      payments: [
        {
          id: "p1",
          razorpayPaymentId: null,
          amount: 10000,
          status: "PAID",
          refundId: null,
          refundStatus: null,
        },
      ],
    });
    const after = makeOrder({
      paymentMethod: "COD",
      paymentStatus: "REFUNDED",
      payments: [
        {
          id: "p1",
          razorpayPaymentId: null,
          amount: 10000,
          status: "PAID",
          refundId: null,
          refundStatus: "REFUNDED",
        },
      ],
    });
    mocks.getOrderByNumber.mockResolvedValueOnce(order).mockResolvedValueOnce(after);

    const result = await recordRefund("AHC-1001", "admin1");

    expect(mocks.createRazorpayRefund).not.toHaveBeenCalled();
    expect(mocks.tx.order.update).toHaveBeenCalledWith({
      where: { id: "o1" },
      data: { paymentStatus: "REFUNDED" },
    });
    expect(result.paymentStatus).toBe("REFUNDED");
  });
});
