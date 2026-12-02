"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { adminFetch, paiseToRupees } from "@/components/admin/api";

type Order = {
  orderNumber: string;
  status: string;
  statusLabel: string;
  paymentStatus: string;
  paymentMethod: string;
  totalPaise: number;
  placedAt: string;
  customer: { name: string; phone: string };
};

const statuses = [
  "",
  "ORDER_PLACED",
  "ORDER_CONFIRMED",
  "PROCESSING",
  "READY_TO_SHIP",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load(nextStatus = status) {
    try {
      const result = await adminFetch<{ data: Order[] }>(
        `/api/admin/orders?limit=100${nextStatus ? `&status=${nextStatus}` : ""}`,
      );
      setOrders(result.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Orders</h1>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}
      <div className="mb-4 flex gap-2">
        <select
          className="rounded border p-2"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            void load(event.target.value);
          }}
        >
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value ? value.replaceAll("_", " ") : "All statuses"}
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="grid gap-3">
          {orders.map((order) => (
            <Link
              key={order.orderNumber}
              href={`/admin/orders/${order.orderNumber}`}
              className="rounded border bg-white p-4 hover:border-black"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>{order.orderNumber}</strong>
                <span className="text-sm">{order.statusLabel}</span>
              </div>
              <p className="text-sm">
                {order.customer.name} · {order.customer.phone}
              </p>
              <p className="text-sm">
                ₹{paiseToRupees(order.totalPaise)} · {order.paymentMethod} /{" "}
                {order.paymentStatus} · {new Date(order.placedAt).toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
