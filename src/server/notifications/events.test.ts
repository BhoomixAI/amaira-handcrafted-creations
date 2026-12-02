import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendNotification: vi.fn(),
}));

vi.mock("../env", () => ({
  getEnv: () => ({
    SMS_PROVIDER: "console",
    MSG91_TEMPLATE_ORDER_PLACED: "tpl-placed",
    MSG91_TEMPLATE_OWNER_NEW_ORDER: "tpl-owner-order",
    MSG91_TEMPLATE_ORDER_STATUS: "tpl-status",
    MSG91_TEMPLATE_REFUND_PROCESSED: "tpl-refund",
    MSG91_TEMPLATE_CUSTOM_REQUEST_QUOTED: "tpl-quote",
  }),
}));
vi.mock("./index", () => ({
  sendNotification: mocks.sendNotification,
  notify: (p: unknown) => void mocks.sendNotification(p),
}));

import {
  notifyCustomRequestQuoted,
  notifyOrderPlaced,
  notifyOrderStatusChanged,
  notifyRefundProcessed,
} from "./events";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.sendNotification.mockResolvedValue(undefined);
});

describe("notification events", () => {
  it("notifies customer and owner on order placed", () => {
    notifyOrderPlaced({
      customerPhone: "9876543210",
      ownerPhone: "9999999999",
      orderNumber: "AHC-1",
      totalPaise: 15000,
    });
    expect(mocks.sendNotification).toHaveBeenCalledTimes(2);
  });

  it("notifies on status change only for key statuses", () => {
    notifyOrderStatusChanged({
      customerPhone: "9876543210",
      orderNumber: "AHC-1",
      status: "SHIPPED",
    });
    notifyOrderStatusChanged({
      customerPhone: "9876543210",
      orderNumber: "AHC-1",
      status: "PROCESSING",
    });
    expect(mocks.sendNotification).toHaveBeenCalledTimes(1);
  });

  it("notifies refund and custom quote", () => {
    notifyRefundProcessed({ customerPhone: "9876543210", orderNumber: "AHC-1" });
    notifyCustomRequestQuoted({
      customerPhone: "9876543210",
      requestNumber: "CR-01",
      quotedPricePaise: 50000,
    });
    expect(mocks.sendNotification).toHaveBeenCalledTimes(2);
  });
});
