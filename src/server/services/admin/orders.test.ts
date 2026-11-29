import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../orders", () => ({
  canTransitionOrderStatus: vi.fn(),
  cancelOrder: vi.fn(),
  getOrderByNumber: vi.fn(),
  serializeOrderForOwner: vi.fn((order: unknown) => order),
}));

vi.mock("../../db", () => ({
  prisma: {
    order: { update: vi.fn() },
    $transaction: vi.fn(),
  },
}));

import { prisma } from "../../db";
import { canTransitionOrderStatus, cancelOrder, getOrderByNumber } from "../orders";
import { approveCancellation, markCodPaid, updateOrderStatus } from "./orders";

const transition = canTransitionOrderStatus as unknown as ReturnType<typeof vi.fn>;
const cancel = cancelOrder as unknown as ReturnType<typeof vi.fn>;
const getOrder = getOrderByNumber as unknown as ReturnType<typeof vi.fn>;
const orderUpdate = prisma.order.update as unknown as ReturnType<typeof vi.fn>;
const transaction = prisma.$transaction as unknown as ReturnType<typeof vi.fn>;

const order = {
  id: "order-1",
  orderNumber: "AHC-1045",
  status: "ORDER_PLACED",
  paymentMethod: "COD",
  cancelRequestedAt: null,
};

beforeEach(() => {
  vi.clearAllMocks();
  getOrder.mockResolvedValue({ ...order });
  transition.mockReturnValue(true);
  transaction.mockImplementation(async (callback: (client: unknown) => unknown) => callback({}));
});

describe("admin order actions", () => {
  it("rejects invalid status transitions", async () => {
    getOrder.mockResolvedValue({ ...order, status: "DELIVERED" });
    transition.mockReturnValue(false);
    await expect(updateOrderStatus("AHC-1045", "PROCESSING", "admin-1")).rejects.toMatchObject({
      status: 409,
    });
  });

  it("only marks COD orders as paid", async () => {
    getOrder.mockResolvedValue({ ...order, paymentMethod: "RAZORPAY" });
    await expect(markCodPaid("AHC-1045")).rejects.toMatchObject({ status: 400 });
    expect(orderUpdate).not.toHaveBeenCalled();
  });

  it("approves pending cancellation requests", async () => {
    getOrder.mockResolvedValue({ ...order, cancelRequestedAt: new Date("2026-11-29T10:00:00Z") });
    await approveCancellation("AHC-1045", "admin-1");
    expect(cancel).toHaveBeenCalledWith(
      expect.anything(),
      "order-1",
      "Cancellation approved",
      "admin-1",
    );
  });
});
