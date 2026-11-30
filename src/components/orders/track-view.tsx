"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, buildQuery, errorMessage } from "@/lib/api";
import { formatDate, formatPaise } from "@/lib/format";
import type { Order } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, Card, ErrorState, Skeleton, TextAreaField, TextField } from "@/components/ui";
import { useToast } from "@/components/providers/toast";
import { OrderDetails, OrderStatusBadge, OrderTimeline } from "@/components/orders/order-parts";
import styles from "@/components/orders/order.module.css";

function normaliseOrderNumber(value: string): string {
  return value.trim().toUpperCase();
}

export function TrackView() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();

  const initialOrder = normaliseOrderNumber(params.get("order") ?? "");
  const initialPhone = params.get("phone") ?? "";

  const [orderInput, setOrderInput] = useState(initialOrder);
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [submitted, setSubmitted] = useState(
    initialOrder && initialPhone ? { orderNumber: initialOrder, phone: initialPhone } : null,
  );
  const [cancelOpen, setCancelOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const path = submitted
    ? `/api/orders/track${buildQuery({
        orderNumber: submitted.orderNumber,
        phone: submitted.phone,
      })}`
    : null;

  const { data, error, loading, refresh } = useApi<{ order: Order }>(path);
  const order = data?.order ?? null;

  useEffect(() => {
    if (!submitted) return;
    const id = window.setInterval(() => void refresh(), 25000);
    return () => window.clearInterval(id);
  }, [submitted, refresh]);

  function track(event: React.FormEvent) {
    event.preventDefault();
    const orderNumber = normaliseOrderNumber(orderInput);
    const phone = phoneInput.trim();
    if (!orderNumber || !phone) return;
    setSubmitted({ orderNumber, phone });
    setCancelOpen(false);
    router.replace(
      `/track?order=${encodeURIComponent(orderNumber)}&phone=${encodeURIComponent(phone)}`,
      {
        scroll: false,
      },
    );
  }

  async function requestCancellation(event: React.FormEvent) {
    event.preventDefault();
    if (!order || !submitted) return;
    setCancelBusy(true);
    setCancelError(null);
    try {
      await api.post(`/api/orders/${order.orderNumber}/cancel-request`, {
        phone: submitted.phone,
        reason: reason.trim(),
      });
      toast("Cancellation requested");
      setCancelOpen(false);
      setReason("");
      refresh();
    } catch (err) {
      setCancelError(errorMessage(err));
    } finally {
      setCancelBusy(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <div>
        <h1 className="page-title">Track your order</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          Enter the order number from your confirmation and the phone number used at checkout.
        </p>
      </div>

      <Card className={styles.trackCard}>
        <form className={styles.formGrid} onSubmit={track}>
          <div className={styles.formField}>
            <TextField
              label="Order number"
              placeholder="AHC-1044"
              value={orderInput}
              onChange={(event) => setOrderInput(event.target.value.toUpperCase())}
              autoComplete="off"
              required
            />
          </div>
          <div className={styles.formField}>
            <TextField
              label="Phone number"
              type="tel"
              inputMode="tel"
              placeholder="10-digit mobile"
              value={phoneInput}
              onChange={(event) => setPhoneInput(event.target.value)}
              autoComplete="tel"
              required
            />
          </div>
          <Button type="submit" loading={loading && Boolean(submitted)}>
            Track order
          </Button>
        </form>
      </Card>

      {submitted && loading ? (
        <Card className={styles.trackCard} aria-busy="true">
          <Skeleton width="220px" height={28} />
          <Skeleton height={160} />
          <Skeleton height={120} />
        </Card>
      ) : null}

      {submitted && !loading && error ? <ErrorState message={error} onRetry={refresh} /> : null}

      {submitted && !loading && order ? (
        <Card className={styles.trackCard}>
          <div className={styles.trackHead}>
            <div>
              <div className={styles.trackNumber}>{order.orderNumber}</div>
              <div className={styles.trackMeta}>
                Placed {formatDate(order.placedAt)} · {formatPaise(order.totalPaise)}
              </div>
            </div>
            <OrderStatusBadge order={order} />
          </div>

          <OrderTimeline order={order} />
          <OrderDetails order={order} />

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
                  <Button type="submit" loading={cancelBusy} disabled={reason.trim().length < 3}>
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

          <p className={styles.autoNote}>
            This page updates on its own whenever the shop changes your order&apos;s status.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
