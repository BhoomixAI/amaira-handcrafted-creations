"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { adminFetch, paiseToRupees } from "@/components/admin/api";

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

  async function load() {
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
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [orderNumber]);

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

  if (loading) return <main className="p-6">Loading order...</main>;
  if (!order) return <main className="p-6">{message || "Order not found."}</main>;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <Link href="/admin/orders" className="text-sm underline">
        Back to orders
      </Link>
      <h1 className="mb-2 mt-3 text-2xl font-bold">Order {order.orderNumber}</h1>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Order</h2>
          <p>Status: {order.statusLabel}</p>
          <p>Payment: {order.paymentMethod} / {order.paymentStatus}</p>
          <p>Placed: {new Date(order.placedAt).toLocaleString()}</p>
          <p>Total: ₹{paiseToRupees(order.totalPaise)}</p>
          <p>Subtotal: ₹{paiseToRupees(order.subtotalPaise)}</p>
          <p>Discount: ₹{paiseToRupees(order.discountPaise)}</p>
          <p>Delivery: ₹{paiseToRupees(order.deliveryFeePaise)}</p>
          {order.couponCode && <p>Coupon: {order.couponCode}</p>}
        </section>

        <section className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Customer</h2>
          <p>{order.customer.name}</p>
          <p>{order.customer.phone}</p>
          <p>{order.customer.email || "No email"}</p>
          {order.shippingAddress && (
            <p className="mt-2 text-sm">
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
        </section>
      </div>

      <section className="mt-4 rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Actions</h2>
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <label>
            New status
            <select
              className="mt-1 w-full rounded border p-2"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label>
            Note
            <input
              className="mt-1 w-full rounded border p-2"
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </label>
          <button className="self-end rounded bg-black px-4 py-2 text-white" onClick={() => void changeStatus()}>
            Update status
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {order.paymentMethod === "COD" && order.paymentStatus !== "PAID" && (
            <button className="rounded border px-3 py-1 text-sm" onClick={() => void markCodPaid()}>
              Mark COD paid
            </button>
          )}
          {order.cancelRequestedAt && (
            <>
              <button
                className="rounded border px-3 py-1 text-sm"
                onClick={() => void handleCancellation("approve")}
              >
                Approve cancellation
              </button>
              <button
                className="rounded border px-3 py-1 text-sm"
                onClick={() => void handleCancellation("decline")}
              >
                Decline cancellation
              </button>
            </>
          )}
          {order.refundRequested && (
            <button className="rounded border px-3 py-1 text-sm" onClick={() => void recordRefund()}>
              Record refund
            </button>
          )}
        </div>
      </section>

      <section className="mt-4 rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Items</h2>
        {order.items.map((item) => (
          <div key={item.id} className="border-b py-2 last:border-0">
            <p>{item.productName}{item.variantName ? ` · ${item.variantName}` : ""}</p>
            <p className="text-sm">
              {item.quantity} × ₹{paiseToRupees(item.unitPricePaise)} = ₹
              {paiseToRupees(item.lineTotalPaise)}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-4 rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Status history</h2>
        {order.statusHistory.map((entry, index) => (
          <p key={index} className="text-sm">
            {entry.toLabel}
            {entry.note ? ` — ${entry.note}` : ""} ·{" "}
            {new Date(entry.createdAt).toLocaleString()}
          </p>
        ))}
      </section>
    </main>
  );
}
