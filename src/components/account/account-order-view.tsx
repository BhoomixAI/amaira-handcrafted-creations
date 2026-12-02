"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Order } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, Card, ErrorState, Skeleton, TextAreaField } from "@/components/ui";
import { useToast } from "@/components/providers/toast";
import { OrderDetails, OrderStatusBadge, OrderTimeline } from "@/components/orders/order-parts";
import styles from "@/components/orders/order.module.css";
import accountStyles from "@/components/account/account.module.css";

export function AccountOrderView({ orderNumber }: { orderNumber: string }) {
  const { toast } = useToast();
  const { data, error, loading, refresh } = useApi<{ order: Order }>(
    `/api/me/orders/${encodeURIComponent(orderNumber)}`,
  );
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const order = data?.order ?? null;

  async function requestCancellation(event: React.FormEvent) {
    event.preventDefault();
    if (!order?.customer?.phone) return;
    setBusy(true);
    setCancelError(null);
    try {
      await api.post(`/api/orders/${order.orderNumber}/cancel-request`, {
        phone: order.customer.phone,
        reason: reason.trim(),
      });
      toast("Cancellation requested");
      setCancelOpen(false);
      setReason("");
      refresh();
    } catch (err) {
      setCancelError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className={`container ${accountStyles.page}`} aria-busy="true">
        <Skeleton width="200px" height={24} />
        <Skeleton height={520} radius={20} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={`container ${accountStyles.page}`}>
        <ErrorState message={error ?? "We couldn't find that order."} onRetry={refresh} />
        <Link href="/account" className={accountStyles.backLink}>
          Back to my account
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <Link href="/account" className={accountStyles.backLink}>
        Back to my account
      </Link>

      <Card className={styles.trackCard}>
        <div className={styles.trackHead}>
          <div>
            <div className={styles.trackNumber}>{order.orderNumber}</div>
            <div className={styles.trackMeta}>{order.statusLabel}</div>
          </div>
          <OrderStatusBadge order={order} />
        </div>

        <OrderTimeline order={order} />
        <OrderDetails order={order} allowReview />

        {order.canRequestCancellation ? (
          cancelOpen ? (
            <form className={styles.cancelForm} onSubmit={requestCancellation}>
              <TextAreaField
                label="Why would you like to cancel?"
                placeholder="Tell the shop a little about the reason."
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                required
              />
              {cancelError ? (
                <p className={styles.cancelled} role="alert">
                  {cancelError}
                </p>
              ) : null}
              <div className="row-wrap">
                <Button type="submit" loading={busy} disabled={reason.trim().length < 3}>
                  Send cancellation request
                </Button>
                <Button
                  type="button"
                  variant="quiet"
                  onClick={() => {
                    setCancelOpen(false);
                    setCancelError(null);
                  }}
                >
                  Keep my order
                </Button>
              </div>
            </form>
          ) : (
            <div className={styles.cancelBox}>
              <Button variant="secondary" onClick={() => setCancelOpen(true)}>
                Request cancellation
              </Button>
              <span className={styles.cancelHint}>
                Possible until the order goes into processing.
              </span>
            </div>
          )
        ) : null}

        {order.cancelRequestedAt ? (
          <p className={styles.pending}>Cancellation requested. The shop will confirm shortly.</p>
        ) : null}
      </Card>
    </div>
  );
}
