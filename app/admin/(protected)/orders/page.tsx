"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { adminFetch, paiseToRupees } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Badge, SelectField } from "@/components/ui";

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

  const load = useCallback(
    async (nextStatus = status) => {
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
    },
    [status],
  );

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Orders</h1>
      {message && <p className={styles.message}>{message}</p>}
      <div className={styles.toolbar}>
        <SelectField
          label="Status"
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
        </SelectField>
      </div>
      {loading ? (
        <p className={styles.mutedText}>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className={styles.mutedText}>No orders found.</p>
      ) : (
        <div className={styles.rows}>
          {orders.map((order) => (
            <Link
              key={order.orderNumber}
              href={`/admin/orders/${order.orderNumber}`}
              className={`${styles.card} ${styles.cardHover}`}
            >
              <div className={styles.rowBetween}>
                <strong>{order.orderNumber}</strong>
                <Badge tone="amber">{order.statusLabel}</Badge>
              </div>
              <p className={styles.text}>
                {order.customer.name} · {order.customer.phone}
              </p>
              <p className={styles.text}>
                ₹{paiseToRupees(order.totalPaise)} · {order.paymentMethod} / {order.paymentStatus} ·{" "}
                {new Date(order.placedAt).toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
