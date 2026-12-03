"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { CartItem, CartQuote } from "@/lib/types";
import { Button, ButtonLink, Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import styles from "./cart.module.css";

export function CartView() {
  const {
    cart,
    loading,
    error,
    setQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    quote,
    refresh,
  } = useCart();
  const { toast } = useToast();
  const [couponInput, setCouponInput] = useState("");
  const [couponMessage, setCouponMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [quoteData, setQuoteData] = useState<CartQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  useEffect(() => {
    if (!cart || cart.items.length === 0) return;
    let cancelled = false;

    async function run() {
      try {
        const result = await quote("STANDARD");
        if (!cancelled) {
          setQuoteData(result);
          setQuoteError(null);
        }
      } catch (err) {
        if (!cancelled) setQuoteError(errorMessage(err));
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [cart, quote]);

  if (loading && !cart) return <CartSkeleton />;
  if (error && !cart) {
    return (
      <div className="container section">
        <ErrorState message={error} onRetry={refresh} />
      </div>
    );
  }

  async function changeQuantity(item: CartItem, next: number) {
    if (next < 1 || next > item.maxQuantity) return;
    setBusyId(item.id);
    try {
      await setQuantity(item.id, next);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(item: CartItem) {
    setBusyId(item.id);
    try {
      await removeItem(item.id);
      toast("Removed from cart");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function apply(event: React.FormEvent) {
    event.preventDefault();
    const code = couponInput.trim();
    if (!code) return;
    setCouponBusy(true);
    try {
      const coupon = await applyCoupon(code);
      setCouponMessage({
        text: `${coupon.code} applied — you save ${formatPaise(coupon.discountPaise)}`,
        ok: true,
      });
      setCouponInput("");
    } catch (err) {
      setCouponMessage({ text: errorMessage(err), ok: false });
    } finally {
      setCouponBusy(false);
    }
  }

  async function removeAppliedCoupon() {
    setCouponBusy(true);
    try {
      await removeCoupon();
      setCouponMessage({ text: "Coupon removed", ok: true });
    } catch (err) {
      setCouponMessage({ text: errorMessage(err), ok: false });
    } finally {
      setCouponBusy(false);
    }
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container section">
        <h1 className="page-title" style={{ marginBottom: 20 }}>
          Your cart
        </h1>
        <EmptyState
          title="Your bag is feeling a little lonely 🥺 ♡"
          description="Find something that makes you smile."
          action={<ButtonLink href="/shop">Start shopping</ButtonLink>}
        />
      </div>
    );
  }

  const pricing = quoteData?.pricing;
  const discount = pricing?.discountPaise ?? 0;
  const delivery = pricing?.deliveryFeePaise;
  const total = pricing?.totalPaise ?? cart.subtotalPaise;

  return (
    <div className={`container ${styles.page}`}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "6px 14px" }}>
        <h1 className="page-title">Your cart</h1>
        <span className="muted" style={{ fontSize: 14 }}>
          {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      {cart.clamped ? (
        <p className="alert alert-info" role="status">
          Some quantities were reduced to match available stock.
        </p>
      ) : null}

      <div className={styles.layout}>
        <div className={styles.lines}>
          {cart.items.map((item) => (
            <Card key={item.id} className={styles.line}>
              <Link
                href={`/product/${item.productSlug}`}
                className={styles.thumb}
                aria-label={`View ${item.productName}`}
              >
                <ProductImage
                  src={item.imageUrl}
                  alt={item.productName}
                  label={item.productName}
                  radius={14}
                  sizes="84px"
                />
              </Link>
              <div className={styles.info}>
                <Link href={`/product/${item.productSlug}`} className={styles.name}>
                  {item.productName}
                </Link>
                <span className={styles.meta}>{item.variantName}</span>
                <span className={styles.meta}>{formatPaise(item.unitPricePaise)} each</span>
                {item.clamped ? (
                  <span className={styles.meta} style={{ color: "var(--marigold-ink)" }}>
                    Only {item.maxQuantity} available
                  </span>
                ) : null}
              </div>
              <div
                className={styles.qty}
                role="group"
                aria-label={`Quantity for ${item.productName}`}
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={busyId === item.id || item.quantity <= 1}
                  onClick={() => changeQuantity(item, item.quantity - 1)}
                >
                  <MinusIcon />
                </button>
                <span aria-live="polite">{item.quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={busyId === item.id || item.quantity >= item.maxQuantity}
                  onClick={() => changeQuantity(item, item.quantity + 1)}
                >
                  <PlusIcon />
                </button>
              </div>
              <span className={styles.lineTotal}>{formatPaise(item.lineTotalPaise)}</span>
              <button
                type="button"
                className={styles.remove}
                disabled={busyId === item.id}
                onClick={() => remove(item)}
                aria-label={`Remove ${item.productName} from cart`}
              >
                Remove
              </button>
            </Card>
          ))}

          <div>
            <Link href="/shop" className={styles.continue}>
              ← Continue shopping
            </Link>
          </div>
        </div>

        <Card className={styles.summary}>
          <h2 className={styles.summaryTitle}>Order summary</h2>

          <form className={styles.couponRow} onSubmit={apply}>
            <label htmlFor="coupon" className="visually-hidden">
              Coupon code
            </label>
            <input
              id="coupon"
              type="text"
              placeholder="Coupon code"
              value={couponInput}
              onChange={(event) => setCouponInput(event.target.value)}
              autoComplete="off"
            />
            <Button type="submit" variant="secondary" loading={couponBusy}>
              Apply
            </Button>
          </form>

          {couponMessage ? (
            <p
              role="status"
              className={`${styles.couponNote} ${couponMessage.ok ? styles.couponOk : styles.couponBad}`}
            >
              {couponMessage.text}
            </p>
          ) : null}

          {cart.couponCode ? (
            <div className={styles.row} style={{ fontSize: 14 }}>
              <span>
                Coupon <strong>{cart.couponCode}</strong>
              </span>
              <button
                type="button"
                className={styles.continue}
                style={{ background: "none", border: 0, cursor: "pointer", fontSize: 14 }}
                onClick={removeAppliedCoupon}
                disabled={couponBusy}
              >
                Remove
              </button>
            </div>
          ) : null}

          <div className={styles.rows}>
            <div className={styles.row}>
              <span>Subtotal</span>
              <span>{formatPaise(cart.subtotalPaise)}</span>
            </div>
            {discount > 0 ? (
              <div className={`${styles.row} ${styles.discount}`}>
                <span>Discount{cart.couponCode ? ` (${cart.couponCode})` : ""}</span>
                <span>−{formatPaise(discount)}</span>
              </div>
            ) : null}
            <div className={styles.row}>
              <span>Delivery · Standard</span>
              <span>
                {delivery === undefined
                  ? quoteError
                    ? "—"
                    : "Calculating…"
                  : delivery === 0
                    ? "Free"
                    : formatPaise(delivery)}
              </span>
            </div>
            <div className={styles.total}>
              <span>Total</span>
              <span>{formatPaise(total)}</span>
            </div>
          </div>

          <p className={styles.note}>
            Demo charges: Porter same-day in Delhi ₹99, standard ₹60 (free over ₹999). Choose at
            checkout.
          </p>

          {quoteError ? (
            <p className={styles.couponNote} style={{ color: "var(--red)" }} role="status">
              Delivery total will be confirmed at checkout.
            </p>
          ) : null}

          <ButtonLink href="/checkout" block>
            Proceed to checkout
          </ButtonLink>
        </Card>
      </div>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <Skeleton width="200px" height={40} />
      <div className={styles.layout}>
        <div className={styles.lines}>
          {[0, 1].map((index) => (
            <Skeleton key={index} height={112} radius={20} />
          ))}
        </div>
        <Skeleton height={340} radius={20} />
      </div>
    </div>
  );
}
