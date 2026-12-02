import { getEnv } from "../env";
import { notify } from "./index";

export function notifyOrderPlaced(input: {
  customerPhone: string;
  ownerPhone?: string | null;
  orderNumber: string;
  totalPaise: number;
}): void {
  const env = getEnv();
  const total = `Rs ${(input.totalPaise / 100).toFixed(2)}`;
  notify({
    phone: input.customerPhone,
    templateId: env.MSG91_TEMPLATE_ORDER_PLACED,
    variables: { order_number: input.orderNumber, total },
  });
  notify({
    phone: input.ownerPhone,
    templateId: env.MSG91_TEMPLATE_OWNER_NEW_ORDER,
    variables: { order_number: input.orderNumber, total },
  });
}

const STATUS_NOTIFY: Record<string, string> = {
  ORDER_CONFIRMED: "confirmed",
  SHIPPED: "shipped",
  DELIVERED: "delivered",
  CANCELLED: "cancelled",
};

export function notifyOrderStatusChanged(input: {
  customerPhone: string;
  orderNumber: string;
  status: string;
}): void {
  const label = STATUS_NOTIFY[input.status];
  if (!label) return;
  const env = getEnv();
  notify({
    phone: input.customerPhone,
    templateId: env.MSG91_TEMPLATE_ORDER_STATUS,
    variables: { order_number: input.orderNumber, status: label },
  });
}

export function notifyRefundProcessed(input: { customerPhone: string; orderNumber: string }): void {
  const env = getEnv();
  notify({
    phone: input.customerPhone,
    templateId: env.MSG91_TEMPLATE_REFUND_PROCESSED,
    variables: { order_number: input.orderNumber },
  });
}

export function notifyCustomRequestQuoted(input: {
  customerPhone: string;
  requestNumber: string;
  quotedPricePaise?: number | null;
}): void {
  const env = getEnv();
  notify({
    phone: input.customerPhone,
    templateId: env.MSG91_TEMPLATE_CUSTOM_REQUEST_QUOTED,
    variables: {
      request_number: input.requestNumber,
      quoted_price:
        input.quotedPricePaise != null ? `Rs ${(input.quotedPricePaise / 100).toFixed(2)}` : "",
    },
  });
}
