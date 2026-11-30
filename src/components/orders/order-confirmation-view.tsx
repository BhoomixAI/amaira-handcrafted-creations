"use client";

import { useSearchParams } from "next/navigation";
import { formatPaise } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { ButtonLink, Card, ErrorState, Skeleton } from "@/components/ui";
import { CheckIcon } from "@/components/icons";
import { useAuth } from "@/components/providers/auth";
import { paymentText } from "@/components/orders/order-parts";
import styles from "@/components/orders/order.module.css";

export function OrderConfirmationView({ orderNumber }: { orderNumber: string }) {
  const params = useSearchParams();
  const { user, ready } = useAuth();
  const phone = params.get("phone") ?? "";

  const path = phone
    ? `/api/orders/track?orderNumber=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`
    : ready && user
      ? `/api/me/orders/${encodeURIComponent(orderNumber)}`
      : null;

  const { data, error, loading, refresh } = useApi<{ order: Order }>(path);
  const order = data?.order ?? null;

  const trackHref = phone
    ? `/track?order=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`
    : `/track?order=${encodeURIComponent(orderNumber)}`;

  if (!ready || (path && loading)) {
    return (
      <div className={styles.confirmWrap} aria-busy="true">
        <Skeleton height={380} radius={20} />
      </div>
    );
  }

  if (!path) {
    return (
      <div className={styles.confirmWrap}>
        <Card className={styles.confirmCard}>
          <h1 className={styles.confirmTitle}>Your order is on its way to being confirmed.</h1>
          <p className={styles.confirmMeta}>
            To see order {orderNumber}, open your tracking link with the phone number used at
            checkout.
          </p>
          <ButtonLink href={trackHref}>Open tracking</ButtonLink>
        </Card>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container section">
        <ErrorState message={error ?? "We couldn't find that order."} onRetry={refresh} />
      </div>
    );
  }

  return (
    <div className={styles.confirmWrap}>
      <Card className={styles.confirmCard}>
        <span className={styles.checkCircle}>
          <CheckIcon size={30} />
        </span>
        <h1 className={styles.confirmTitle}>Thank you! Your order is placed.</h1>
        <p className={styles.confirmText}>
          Order <strong>{order.orderNumber}</strong> · {formatPaise(order.totalPaise)}
        </p>
        <p className={styles.confirmMeta}>
          {paymentText(order)}. You&apos;ll get an update as soon as the shop confirms it.
        </p>

        {order.paymentStatus === "PENDING" && order.paymentMethod === "RAZORPAY" ? (
          <p role="status" className={styles.pending}>
            If you just completed the payment, confirmation can take a moment. Your order is saved
            either way.
          </p>
        ) : null}

        <div className={styles.confirmActions}>
          <ButtonLink href={trackHref}>Track this order</ButtonLink>
          <ButtonLink href="/shop" variant="secondary">
            Continue shopping
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
