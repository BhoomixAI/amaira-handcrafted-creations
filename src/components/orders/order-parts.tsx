import type { Order, OrderStatus } from "@/lib/types";
import { formatDate, formatPaise } from "@/lib/format";
import { Badge } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import styles from "./order.module.css";

const FLOW: Array<{ status: OrderStatus; label: string }> = [
  { status: "ORDER_PLACED", label: "Order placed" },
  { status: "ORDER_CONFIRMED", label: "Order confirmed" },
  { status: "PROCESSING", label: "Processing" },
  { status: "READY_TO_SHIP", label: "Ready to ship" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { status: "DELIVERED", label: "Delivered" },
];

const STATUS_TONE: Record<
  OrderStatus,
  "default" | "rose" | "green" | "amber" | "red" | "blue" | "ink"
> = {
  ORDER_PLACED: "blue",
  ORDER_CONFIRMED: "blue",
  PROCESSING: "amber",
  READY_TO_SHIP: "amber",
  SHIPPED: "rose",
  OUT_FOR_DELIVERY: "rose",
  DELIVERED: "green",
  CANCELLED: "red",
};

export function paymentText(order: Order): string {
  if (order.paymentStatus === "PAID") {
    return order.paymentMethod === "COD" ? "Paid � cash on delivery" : "Paid online";
  }
  if (order.paymentStatus === "REFUNDED") return "Refunded";
  if (order.paymentStatus === "FAILED") return "Payment failed";
  return order.paymentMethod === "COD"
    ? "Cash on delivery � pay when it arrives"
    : "Online payment pending";
}

export function deliveryText(order: Order): string {
  if (order.deliveryMethod === "PORTER_SAME_DAY") return "Same-day via Porter, within Delhi";
  return "Standard delivery, 2�5 days";
}

export function OrderStatusBadge({ order }: { order: Order }) {
  return <Badge tone={STATUS_TONE[order.status]}>{order.statusLabel}</Badge>;
}

export function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "CANCELLED") {
    return <p className={styles.cancelled}>This order was cancelled.</p>;
  }

  const currentIndex = FLOW.findIndex((step) => step.status === order.status);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <ol className={styles.timeline} aria-label="Order progress">
      {FLOW.map((step, index) => {
        const done = index < activeIndex;
        const current = index === activeIndex;
        return (
          <li key={step.status} className={styles.step}>
            <span className={styles.markerCol}>
              <span
                className={`${styles.dot} ${done ? styles.dotDone : ""} ${
                  current ? styles.dotCurrent : ""
                }`}
              />
              {index < FLOW.length - 1 ? (
                <span className={`${styles.line} ${done ? styles.lineDone : ""}`} />
              ) : null}
            </span>
            <span
              className={`${styles.stepLabel} ${done ? styles.labelDone : ""} ${
                current ? styles.labelCurrent : ""
              }`}
            >
              {step.label}
              {current ? <span className={styles.currentTag}>Current</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
import { useState } from "react";
import { Button, TextAreaField } from "@/components/ui";
import { useToast } from "@/components/providers/toast";

function ItemReviewAction({ productId }: { productId: string }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (done)
    return (
      <span style={{ fontSize: 12, color: "var(--muted-text, #6B5A70)" }}>Review submitted</span>
    );
  if (!open)
    return (
      <Button variant="quiet" size="sm" onClick={() => setOpen(true)}>
        Write a review
      </Button>
    );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, text }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Could not submit review");
      setDone(true);
      toast("Review submitted for moderation");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not submit review", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 8, marginTop: 8 }}>
      <label style={{ fontSize: 13 }}>
        Rating{" "}
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))}>
          {[5, 4, 3, 2, 1].map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </label>
      <TextAreaField
        label="Review"
        required
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <Button type="submit" size="sm" loading={busy}>
          Submit
        </Button>
        <Button type="button" variant="quiet" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function OrderItems({
  order,
  allowReview = false,
}: {
  order: Order;
  allowReview?: boolean;
}) {
  return (
    <div className={styles.items}>
      {order.items.map((item) => (
        <div key={item.id} className={styles.item} style={{ alignItems: "flex-start" }}>
          <span className={styles.thumb}>
            <ProductImage
              src={null}
              alt={item.productName}
              label={item.productName}
              radius={12}
              sizes="52px"
            />
          </span>
          <span className={styles.itemInfo}>
            <span className={styles.itemName}>{item.productName}</span>
            <br />
            <span className={styles.itemMeta}>
              Qty {item.quantity} × {item.variantName}
            </span>
            {allowReview && order.status === "DELIVERED" && item.productId ? (
              <ItemReviewAction productId={item.productId} />
            ) : null}
          </span>
          <span className={styles.itemLine}>{formatPaise(item.lineTotalPaise)}</span>
        </div>
      ))}
    </div>
  );
}

export function OrderTotals({ order }: { order: Order }) {
  return (
    <div className={styles.totals}>
      <div className={styles.totalRow}>
        <span>Subtotal</span>
        <span>{formatPaise(order.subtotalPaise)}</span>
      </div>
      {order.discountPaise > 0 ? (
        <div className={`${styles.totalRow} ${styles.discount}`}>
          <span>Discount{order.couponCode ? ` (${order.couponCode})` : ""}</span>
          <span>-{formatPaise(order.discountPaise)}</span>
        </div>
      ) : null}
      <div className={styles.totalRow}>
        <span>Delivery</span>
        <span>{order.deliveryFeePaise === 0 ? "Free" : formatPaise(order.deliveryFeePaise)}</span>
      </div>
      <div className={`${styles.totalRow} ${styles.grand}`}>
        <span>Total</span>
        <span>{formatPaise(order.totalPaise)}</span>
      </div>
    </div>
  );
}

export function OrderDetails({
  order,
  allowReview = false,
}: {
  order: Order;
  allowReview?: boolean;
}) {
  return (
    <>
      <OrderItems order={order} allowReview={allowReview} />
      <OrderTotals order={order} />
      <div className={styles.details}>
        <div>
          <div className={styles.detailLabel}>Placed</div>
          <div>{formatDate(order.placedAt)}</div>
        </div>
        <div>
          <div className={styles.detailLabel}>Payment</div>
          <div>{paymentText(order)}</div>
        </div>
        <div>
          <div className={styles.detailLabel}>Delivery</div>
          <div>{deliveryText(order)}</div>
        </div>
        <div>
          <div className={styles.detailLabel}>Address</div>
          <div>
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}
            {order.shippingAddress.landmark ? `, near ${order.shippingAddress.landmark}` : ""}
            <br />
            {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
            {order.shippingAddress.pincode}
          </div>
        </div>
      </div>
      {order.specialInstructions ? (
        <div className={styles.pending}>
          <strong>Your note:</strong> {order.specialInstructions}
        </div>
      ) : null}
      {order.deliveryNotes ? (
        <div className={styles.pending}>
          <strong>Delivery note:</strong> {order.deliveryNotes}
        </div>
      ) : null}
    </>
  );
}
