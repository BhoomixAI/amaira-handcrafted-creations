"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type {
  Address,
  Cart,
  CartQuote,
  CheckoutResponse,
  DeliveryMethod,
  PublicUser,
} from "@/lib/types";
import { uploadImage } from "@/lib/upload";
import { loadRazorpay } from "@/lib/razorpay";
import { useApi } from "@/lib/use-api";
import {
  Button,
  ButtonLink,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  TextAreaField,
  TextField,
} from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import styles from "./checkout.module.css";

type QuoteState = { key: string; quote: CartQuote | null; error: string | null };

function orderUrl(orderNumber: string, phone: string): string {
  return `/order/${orderNumber}?phone=${encodeURIComponent(phone)}`;
}

export function CheckoutView() {
  const { cart, loading, error, refresh } = useCart();
  const { user, ready } = useAuth();

  if (!ready || (loading && !cart)) return <CheckoutSkeleton />;
  if (error && !cart) {
    return (
      <div className="container section">
        <ErrorState message={error} onRetry={refresh} />
      </div>
    );
  }
  if (!cart || cart.items.length === 0) {
    return (
      <div className="container section">
        <EmptyState
          title="Your cart is empty"
          description="Add something lovely before checking out."
          action={<ButtonLink href="/shop">Browse the shop</ButtonLink>}
        />
      </div>
    );
  }

  return <CheckoutForm key={user?.id ?? "guest"} user={user} cart={cart} />;
}

function CheckoutForm({ user, cart }: { user: PublicUser | null; cart: Cart }) {
  const router = useRouter();
  const { quote, refresh } = useCart();
  const { toast } = useToast();
  const addresses = useApi<{ addresses: Address[] }>(user ? "/api/me/addresses" : null);

  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    email: user?.email ?? "",
    line1: "",
    line2: "",
    landmark: "",
    city: "Delhi",
    state: "Delhi",
    pincode: "",
  });
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("STANDARD");
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [notes, setNotes] = useState("");
  const [instructions, setInstructions] = useState("");
  const [referenceUrl, setReferenceUrl] = useState<string | null>(null);
  const [referenceName, setReferenceName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [quoteState, setQuoteState] = useState<QuoteState | null>(null);

  const quoteKey = `${deliveryMethod}|${form.pincode}|${cart.subtotalPaise}|${cart.couponCode ?? ""}`;

  useEffect(() => {
    if (deliveryMethod === "PORTER_SAME_DAY" && !/^\d{6}$/.test(form.pincode)) return;
    let cancelled = false;
    const key = quoteKey;

    async function run() {
      try {
        const result = await quote(
          deliveryMethod,
          deliveryMethod === "PORTER_SAME_DAY" ? form.pincode : undefined,
        );
        if (!cancelled) setQuoteState({ key, quote: result, error: null });
      } catch (err) {
        if (!cancelled) setQuoteState({ key, quote: null, error: errorMessage(err) });
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [quoteKey, deliveryMethod, form.pincode, quote]);

  const currentQuote = quoteState?.key === quoteKey ? quoteState : null;
  const pricing = currentQuote?.quote?.pricing;
  const deliveryFee = pricing?.deliveryFeePaise;
  const discount = pricing?.discountPaise ?? 0;
  const total = pricing?.totalPaise ?? cart.subtotalPaise;

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function applySavedAddress(address: Address) {
    setSelectedAddressId(address.id);
    setForm((current) => ({
      ...current,
      line1: address.line1,
      line2: address.line2 ?? "",
      landmark: address.landmark ?? "",
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    }));
  }

  async function onReference(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Please choose an image under 5 MB.");
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadImage(file, "custom-requests");
      setReferenceUrl(url);
      setReferenceName(file.name);
    } catch (err) {
      setUploadError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function placeOrder(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      if (uploading) throw new Error("Please wait for the reference image to finish uploading.");
      const result = await api.post<CheckoutResponse>("/api/checkout", {
        customerName: form.name.trim(),
        customerPhone: form.phone.trim(),
        customerEmail: form.email.trim() ? form.email.trim() : undefined,
        address: {
          line1: form.line1.trim(),
          line2: form.line2.trim() || undefined,
          landmark: form.landmark.trim() || undefined,
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
        },
        deliveryMethod,
        deliveryNotes: notes.trim() || undefined,
        specialInstructions: instructions.trim() || undefined,
        referenceImageUrl: referenceUrl ?? undefined,
        paymentMethod,
        couponCode: cart.couponCode ?? undefined,
      });

      if (result.clamped) {
        toast("Some quantities were adjusted to available stock.", "info");
      }

      if (paymentMethod === "COD" || !result.payment) {
        try {
          await refresh();
        } catch {
          /* The order is placed; a stale cart badge is not worth blocking the confirmation. */
        }
        toast("Order placed");
        router.push(orderUrl(result.order.orderNumber, form.phone));
        return;
      }

      const ready = await loadRazorpay();
      if (!ready || !result.payment.keyId || !window.Razorpay) {
        throw new Error(
          "Online payment could not be started. Please try again or choose cash on delivery.",
        );
      }

      const checkout = new window.Razorpay({
        key: result.payment.keyId,
        amount: result.payment.amount,
        currency: result.payment.currency,
        name: "Amaira Handcraft Creation",
        description: `Order ${result.order.orderNumber}`,
        order_id: result.payment.razorpayOrderId,
        prefill: {
          name: form.name.trim(),
          contact: form.phone.trim(),
          email: form.email.trim() || undefined,
        },
        notes: { orderNumber: result.order.orderNumber },
        theme: { color: "#C2255C" },
        handler: (response) => {
          void (async () => {
            try {
              await api.post("/api/payments/razorpay/verify", {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              });
              toast("Payment successful");
            } catch (err) {
              toast(errorMessage(err), "error");
            }
            try {
              await refresh();
            } catch {
              /* ignore */
            }
            router.push(orderUrl(result.order.orderNumber, form.phone));
          })();
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            toast("Payment not completed. Your order is saved as pending.", "info");
            router.push(orderUrl(result.order.orderNumber, form.phone));
          },
        },
      });

      checkout.on("payment.failed", () => {
        toast("Payment failed. You can try again.", "error");
        setBusy(false);
      });
      checkout.open();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  const savedAddresses = addresses.data?.addresses ?? [];
  const placingLabel =
    paymentMethod === "COD" ? "Place order · Cash on delivery" : "Pay and place order";

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.head}>
        <h1 className="page-title">Checkout</h1>
        {process.env.NODE_ENV !== "production" ? (
          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={() =>
              setForm({
                name: "Demo Customer",
                phone: "9876543210",
                email: "demo@example.com",
                line1: "12 Demo Lane, Near Market",
                line2: "Flat 3B",
                landmark: "Opposite the park",
                city: "New Delhi",
                state: "Delhi",
                pincode: "110001",
              })
            }
          >
            Fill demo details
          </Button>
        ) : null}
      </div>

      {!user ? (
        <p className={styles.lead}>
          Checking out as a guest.{" "}
          <Link href="/signin?next=/checkout" style={{ fontWeight: 700 }}>
            Sign in
          </Link>{" "}
          to save addresses and see your orders.
        </p>
      ) : null}

      <form className={styles.layout} onSubmit={placeOrder}>
        <div className={styles.main}>
          <Card className={styles.panel}>
            <h2 className={styles.panelTitle}>Contact</h2>
            <div className={styles.grid2}>
              <TextField
                label="Full name"
                value={form.name}
                onChange={(event) => update("name", event.target.value)}
                required
                autoComplete="name"
              />
              <TextField
                label="Phone number"
                type="tel"
                inputMode="tel"
                placeholder="10-digit mobile"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                required
                autoComplete="tel"
              />
              <TextField
                label="Email (optional)"
                type="email"
                placeholder="For your receipt"
                value={form.email}
                onChange={(event) => update("email", event.target.value)}
                autoComplete="email"
              />
            </div>
          </Card>

          <Card className={styles.panel}>
            <h2 className={styles.panelTitle}>Delivery address</h2>

            {user && savedAddresses.length > 0 ? (
              <div className={styles.savedList}>
                <span className={styles.hint}>Use a saved address</span>
                {savedAddresses.map((address) => (
                  <button
                    key={address.id}
                    type="button"
                    className={`${styles.savedButton} ${
                      selectedAddressId === address.id ? styles.savedButtonActive : ""
                    }`}
                    onClick={() => applySavedAddress(address)}
                  >
                    <strong>{address.name}</strong> · {address.phone}
                    <br />
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}, {address.city} {address.pincode}
                  </button>
                ))}
              </div>
            ) : null}

            <TextField
              label="Address"
              placeholder="House / flat, street, area"
              value={form.line1}
              onChange={(event) => update("line1", event.target.value)}
              required
              autoComplete="address-line1"
            />
            <div className={styles.grid2}>
              <TextField
                label="Flat, floor or building (optional)"
                value={form.line2}
                onChange={(event) => update("line2", event.target.value)}
                autoComplete="address-line2"
              />
              <TextField
                label="Landmark (optional)"
                value={form.landmark}
                onChange={(event) => update("landmark", event.target.value)}
              />
              <TextField
                label="City"
                value={form.city}
                onChange={(event) => update("city", event.target.value)}
                required
                autoComplete="address-level2"
              />
              <TextField
                label="State"
                value={form.state}
                onChange={(event) => update("state", event.target.value)}
                required
                autoComplete="address-level1"
              />
              <TextField
                label="PIN code"
                placeholder="6 digits"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(event) =>
                  update("pincode", event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                required
                autoComplete="postal-code"
              />
            </div>
          </Card>

          <Card className={styles.panel}>
            <h2 className={styles.panelTitle}>Delivery preference</h2>
            <div className={styles.radioGroup}>
              <label
                className={`${styles.option} ${
                  deliveryMethod === "PORTER_SAME_DAY" ? styles.optionActive : ""
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "PORTER_SAME_DAY"}
                  onChange={() => setDeliveryMethod("PORTER_SAME_DAY")}
                />
                <span>
                  <strong>Same-day delivery via Porter</strong>
                  <span className={styles.optionMeta}>
                    Within Delhi only, subject to availability. Fee shown in your summary.
                  </span>
                </span>
              </label>
              <label
                className={`${styles.option} ${
                  deliveryMethod === "STANDARD" ? styles.optionActive : ""
                }`}
              >
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === "STANDARD"}
                  onChange={() => setDeliveryMethod("STANDARD")}
                />
                <span>
                  <strong>Standard delivery</strong>
                  <span className={styles.optionMeta}>
                    Delhi NCR and beyond, 2–5 days. Fee shown in your summary.
                  </span>
                </span>
              </label>
            </div>
            {deliveryMethod === "PORTER_SAME_DAY" && !/^\d{6}$/.test(form.pincode) ? (
              <p className={styles.hint}>Enter a 6-digit PIN code to check same-day delivery.</p>
            ) : null}
            {currentQuote?.error ? (
              <p className={styles.error} role="status">
                {currentQuote.error}
              </p>
            ) : null}
          </Card>

          <Card className={styles.panel}>
            <h2 className={styles.panelTitle}>Notes for the maker</h2>
            <TextAreaField
              label="Special instructions (optional)"
              placeholder="e.g. Please make the bouquet in pink and white colours. It is a birthday gift."
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
            />
            <TextAreaField
              label="Delivery notes (optional)"
              placeholder="Gate code, best time to deliver…"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
            <label className="field">
              <span>Reference image (optional)</span>
              <input type="file" accept="image/*" onChange={onReference} disabled={uploading} />
              {uploading ? <span className="field-hint">Uploading…</span> : null}
              {referenceUrl ? (
                <span className={styles.uploadStatus}>Attached: {referenceName}</span>
              ) : null}
              {uploadError ? <span className="field-error">{uploadError}</span> : null}
            </label>
          </Card>

          <Card className={styles.panel}>
            <h2 className={styles.panelTitle}>Payment</h2>
            <div className={styles.radioGroup}>
              <label
                className={`${styles.option} ${
                  paymentMethod === "RAZORPAY" ? styles.optionActive : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "RAZORPAY"}
                  onChange={() => setPaymentMethod("RAZORPAY")}
                />
                <span>
                  <strong>Pay online with Razorpay</strong>
                  <span className={styles.optionMeta}>UPI, cards, netbanking and wallets</span>
                </span>
              </label>
              <label
                className={`${styles.option} ${paymentMethod === "COD" ? styles.optionActive : ""}`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />
                <span>
                  <strong>Cash on delivery</strong>
                  <span className={styles.optionMeta}>Pay when your order arrives</span>
                </span>
              </label>
            </div>
          </Card>
        </div>

        <Card className={`${styles.panel} ${styles.side}`}>
          <h2 className={styles.panelTitle}>Your order</h2>
          <div className={styles.summaryItems}>
            {cart.items.map((item) => (
              <div key={item.id} className={styles.summaryItem}>
                <span className={styles.summaryThumb}>
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.productName}
                    label={item.productName}
                    radius={12}
                    sizes="52px"
                  />
                </span>
                <span className={styles.summaryInfo}>
                  <span className={styles.summaryLine}>{item.productName}</span>
                  <br />
                  <span className={styles.summaryMeta}>
                    Qty {item.quantity} · {item.variantName}
                  </span>
                </span>
                <span className={styles.summaryLine}>{formatPaise(item.lineTotalPaise)}</span>
              </div>
            ))}
          </div>

          <div className={styles.totals}>
            <div className={styles.totalRow}>
              <span>Subtotal</span>
              <span>{formatPaise(cart.subtotalPaise)}</span>
            </div>
            {discount > 0 ? (
              <div className={`${styles.totalRow} ${styles.discount}`}>
                <span>Discount{cart.couponCode ? ` (${cart.couponCode})` : ""}</span>
                <span>−{formatPaise(discount)}</span>
              </div>
            ) : null}
            <div className={styles.totalRow}>
              <span>Delivery</span>
              <span>
                {deliveryFee === undefined
                  ? currentQuote?.error
                    ? "—"
                    : "Checking…"
                  : deliveryFee === 0
                    ? "Free"
                    : formatPaise(deliveryFee)}
              </span>
            </div>
            <div className={`${styles.totalRow} ${styles.grand}`}>
              <span>Total</span>
              <span>{formatPaise(total)}</span>
            </div>
          </div>

          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}

          <Button type="submit" block loading={busy} disabled={uploading}>
            {placingLabel}
          </Button>
          <p className={styles.hint}>
            By placing the order you agree to the shop&apos;s terms and cancellation policy.{" "}
            <Link href="/terms">Read the terms</Link>.
          </p>
        </Card>
      </form>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <Skeleton width="220px" height={40} />
      <div className={styles.layout}>
        <div className={styles.main}>
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} height={190} radius={20} />
          ))}
        </div>
        <Skeleton height={420} radius={20} />
      </div>
    </div>
  );
}
