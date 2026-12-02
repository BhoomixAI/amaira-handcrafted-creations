"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { adminFetch, paiseToRupees } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Badge, Button, ButtonLink, SelectField, TextField } from "@/components/ui";

type OrderItem = {
  id: string;
  productName: string;
  variantName: string | null;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
};

type StatusHistory = {
  fromStatus: string | null;
  toStatus: string;
  toLabel: string;
  note: string | null;
  createdAt: string;
};

type Order = {
  id: string;
  orderNumber: string;
  status: string;
  statusLabel: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryMethod: string;
  deliveryPreference: string | null;
  deliveryNotes: string | null;
  specialInstructions: string | null;
  referenceImageUrl: string | null;
  shippingAddress: Record<string, string | undefined> | null;
  subtotalPaise: number;
  discountPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
  couponCode: string | null;
  refundRequested: boolean;
  refundId?: string | null;
  refundStatus?: string | null;
  cancelRequestedAt: string | null;
  placedAt: string;
  items: OrderItem[];
  statusHistory: StatusHistory[];
  customer: { name: string; phone: string; email: string | null };
};

const statuses = [
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "READY_TO_SHIP",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersDetailPage() {
  const params = useParams() as { orderNumber: string };
  const orderNumber = params.orderNumber;
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (!orderNumber) return;
    try {
      const result = await adminFetch<{ order: Order }>(
        `/api/admin/orders/${encodeURIComponent(orderNumber)}`,
      );
      setOrder(result.order);
      setStatus(result.order.status);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load order");
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

  async function changeStatus() {
    if (!order) return;
    try {
      const result = await adminFetch<{ order: Order }>(
        `/api/admin/orders/${encodeURIComponent(order.orderNumber)}/status`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status, note: note || undefined }),
        },
      );
      setOrder(result.order);
      setStatus(result.order.status);
      setNote("");
      setMessage("Order status updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update status");
    }
  }

  async function markCodPaid() {
    if (!order) return;
    try {
      const result = await adminFetch<{ order: Order }>(
        `/api/admin/orders/${encodeURIComponent(order.orderNumber)}/cod-paid`,
        { method: "POST" },
      );
      setOrder(result.order);
      setMessage("COD marked paid.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not mark paid");
    }
  }

  async function handleCancellation(action: "approve" | "decline") {
    if (!order) return;
    try {
      const result = await adminFetch<{ order: Order }>(
        `/api/admin/orders/${encodeURIComponent(order.orderNumber)}/cancel`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, note: note || undefined }),
        },
      );
      setOrder(result.order);
      setStatus(result.order.status);
      setNote("");
      setMessage(action === "approve" ? "Cancellation approved." : "Cancellation declined.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update cancellation");
    }
  }

  async function recordRefund() {
    if (!order) return;
    try {
      const result = await adminFetch<{ order: Order }>(
        `/api/admin/orders/${encodeURIComponent(order.orderNumber)}/refund`,
        { method: "POST" },
      );
      setOrder(result.order);
      setMessage("Refund recorded.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not record refund");
    }
  }

  if (loading)
    return (
      <div className={styles.page}>
        <p className={styles.mutedText}>Loading order...</p>
      </div>
    );
  if (!order)
    return (
      <div className={styles.page}>
        <p className={styles.mutedText}>{message || "Order not found."}</p>
      </div>
    );

  return (
    <div className={styles.page}>
      <ButtonLink variant="quiet" size="sm" href="/admin/orders">
        Back to orders
      </ButtonLink>
      <h1 className={styles.pageTitle}>Order {order.orderNumber}</h1>
      {message && <p className={styles.message}>{message}</p>}

      <div className={`${styles.grid} ${styles.gridTwo}`}>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Order</h2>
          <div className={styles.rows}>
            <p className={styles.text}>
              Status: <Badge tone="amber">{order.statusLabel}</Badge>
            </p>
            <p className={styles.text}>
              Payment: {order.paymentMethod} /{" "}
              <Badge tone={order.paymentStatus === "PAID" ? "green" : "amber"}>
                {order.paymentStatus}
              </Badge>
            </p>
            {order.refundStatus ? (
              <p className={styles.text}>
                Refund:{" "}
                <Badge
                  tone={
                    order.refundStatus === "REFUNDED"
                      ? "green"
                      : order.refundStatus === "FAILED"
                        ? "red"
                        : "amber"
                  }
                >
                  {order.refundStatus}
                </Badge>
                {order.refundId ? ` (${order.refundId})` : ""}
              </p>
            ) : null}
            <p className={styles.text}>Placed: {new Date(order.placedAt).toLocaleString()}</p>
            <p className={styles.text}>Total: ₹{paiseToRupees(order.totalPaise)}</p>
            <p className={styles.text}>Subtotal: ₹{paiseToRupees(order.subtotalPaise)}</p>
            <p className={styles.text}>Discount: ₹{paiseToRupees(order.discountPaise)}</p>
            <p className={styles.text}>Delivery: ₹{paiseToRupees(order.deliveryFeePaise)}</p>
            {order.couponCode && <p className={styles.text}>Coupon: {order.couponCode}</p>}
          </div>
        </section>

        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Customer</h2>
          <div className={styles.rows}>
            <p className={styles.text}>{order.customer.name}</p>
            <p className={styles.text}>{order.customer.phone}</p>
            <p className={styles.text}>{order.customer.email || "No email"}</p>
            {order.shippingAddress && (
              <p className={styles.smallText}>
                {[
                  order.shippingAddress.line1,
                  order.shippingAddress.line2,
                  order.shippingAddress.landmark,
                  order.shippingAddress.city,
                  order.shippingAddress.state,
                  order.shippingAddress.pincode,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            )}
          </div>
        </section>
      </div>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Actions</h2>
        <div className={`${styles.grid} ${styles.gridThree}`}>
          <SelectField
            label="New status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </SelectField>
          <TextField label="Note" value={note} onChange={(event) => setNote(event.target.value)} />
          <div className={styles.actions}>
            <Button onClick={() => void changeStatus()}>Update status</Button>
          </div>
        </div>
        <div className={styles.actions}>
          {order.paymentMethod === "COD" && order.paymentStatus !== "PAID" && (
            <Button variant="quiet" size="sm" onClick={() => void markCodPaid()}>
              Mark COD paid
            </Button>
          )}
          {order.cancelRequestedAt && (
            <>
              <Button variant="quiet" size="sm" onClick={() => void handleCancellation("approve")}>
                Approve cancellation
              </Button>
              <Button variant="quiet" size="sm" onClick={() => void handleCancellation("decline")}>
                Decline cancellation
              </Button>
            </>
          )}
          {order.refundRequested && (
            <Button variant="quiet" size="sm" onClick={() => void recordRefund()}>
              Record refund
            </Button>
          )}
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Items</h2>
        <div className={styles.rows}>
          {order.items.map((item) => (
            <div key={item.id} className={styles.dividerRow}>
              <p className={styles.text}>
                {item.productName}
                {item.variantName ? ` · ${item.variantName}` : ""}
              </p>
              <p className={styles.smallText}>
                {item.quantity} × ₹{paiseToRupees(item.unitPricePaise)} = ₹
                {paiseToRupees(item.lineTotalPaise)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Status history</h2>
        <div className={styles.rows}>
          {order.statusHistory.map((entry, index) => (
            <p key={index} className={styles.smallText}>
              {entry.toLabel}
              {entry.note ? ` — ${entry.note}` : ""} · {new Date(entry.createdAt).toLocaleString()}
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
