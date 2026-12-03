"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { CartItem, CartQuote, Product, ProductListResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, ButtonLink, Skeleton } from "@/components/ui";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { ProductImage } from "@/components/product-image";
import { CloudLayer, CornerAccents, CrafterMascotArt, PetalField } from "@/components/home/store-illustrations";
import styles from "./cart.module.css";

const GIFT_NOTE_KEY = "amaira_gift_note";

function readGiftNote() {
  try {
    const value: unknown = window.localStorage.getItem(GIFT_NOTE_KEY);
    return typeof value === "string" ? value.slice(0, 500) : "";
  } catch {
    return "";
  }
}

export function CartView() {
  const { cart, loading, error, setQuantity, removeItem, applyCoupon, removeCoupon, quote, refresh, addItem } = useCart();
  const { toast } = useToast();
  const { data: productResponse } = useApi<ProductListResponse>("/api/products?limit=100");
  const products = productResponse?.data ?? [];
  const [couponInput, setCouponInput] = useState("");
  const [couponMessage, setCouponMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [sampleBusy, setSampleBusy] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [quoteData, setQuoteData] = useState<CartQuote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate the optional note after mount
    setGiftNote(readGiftNote());
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(GIFT_NOTE_KEY, giftNote.slice(0, 500));
    } catch {
      // The note remains usable for this visit if storage is unavailable.
    }
  }, [giftNote]);

  useEffect(() => {
    if (!cart || cart.items.length === 0) {
      setQuoteData(null);
      return;
    }
    let cancelled = false;
    async function loadQuote() {
      try {
        const result = await quote("PORTER_SAME_DAY");
        if (!cancelled) {
          setQuoteData(result);
          setQuoteError(null);
        }
      } catch (err) {
        if (!cancelled) setQuoteError(errorMessage(err));
      }
    }
    void loadQuote();
    return () => { cancelled = true; };
  }, [cart, quote]);

  const sampleProducts = useMemo(() => {
    const bouquet = products.find((product) => /bouquet|tulip|flower/i.test(`${product.name} ${product.category.name}`));
    const locket = products.find((product) => product.id !== bouquet?.id && /resin|jewel|pendant/i.test(`${product.name} ${product.category.name}`));
    return [bouquet, locket].filter((product): product is Product => Boolean(product));
  }, [products]);

  async function changeQuantity(item: CartItem, next: number) {
    if (!Number.isFinite(next) || next < 1 || next > item.maxQuantity) return;
    setBusyId(item.id);
    try { await setQuantity(item.id, next); } catch (err) { toast(errorMessage(err), "error"); } finally { setBusyId(null); }
  }

  async function remove(item: CartItem) {
    setBusyId(item.id);
    try { await removeItem(item.id); toast("Removed from your keepsake bag"); } catch (err) { toast(errorMessage(err), "error"); } finally { setBusyId(null); }
  }

  async function addSampleBag() {
    if (!sampleProducts.length) {
      toast("The sample treasures are still being prepared. Please browse the shop.", "info");
      return;
    }
    setSampleBusy(true);
    let added = 0;
    try {
      for (const product of sampleProducts) {
        const variant = product.variants.find((item) => item.inStock) ?? product.variants[0];
        if (variant) { await addItem(variant.id); added += 1; }
      }
      toast(added ? "Sample treasures tucked into your bag ✨" : "Those sample pieces are currently unavailable.", added ? "success" : "info");
    } catch (err) {
      toast(added ? `${added} sample piece added. ${errorMessage(err)}` : errorMessage(err), "error");
    } finally { setSampleBusy(false); }
  }

  async function apply(event: React.FormEvent) {
    event.preventDefault();
    const code = couponInput.trim();
    if (!code) return;
    setCouponBusy(true);
    try {
      const coupon = await applyCoupon(code);
      setCouponMessage({ text: `${coupon.code} applied · You save ${formatPaise(coupon.discountPaise)}`, ok: true });
      setCouponInput("");
    } catch (err) { setCouponMessage({ text: errorMessage(err), ok: false }); } finally { setCouponBusy(false); }
  }

  async function removeAppliedCoupon() {
    setCouponBusy(true);
    try { await removeCoupon(); setCouponMessage({ text: "Coupon removed", ok: true }); } catch (err) { setCouponMessage({ text: errorMessage(err), ok: false }); } finally { setCouponBusy(false); }
  }

  const items = Array.isArray(cart?.items) ? cart.items : [];
  const itemCount = items.reduce((sum, item) => sum + (Number.isFinite(item.quantity) ? item.quantity : 0), 0);
  const pricing = quoteData?.pricing;
  const discount = Number.isFinite(pricing?.discountPaise) ? pricing?.discountPaise ?? 0 : 0;
  const delivery = pricing?.deliveryFeePaise;
  const total = Number.isFinite(pricing?.totalPaise) ? pricing?.totalPaise ?? cart?.subtotalPaise ?? 0 : cart?.subtotalPaise ?? 0;

  return (
    <main className={styles.page}>
      <div className={styles.sky}>
        <div className={styles.atmosphere} aria-hidden="true"><CloudLayer /><PetalField /><CornerAccents /></div>
        <WideVines />
        <section className={styles.content}>
          <header className={styles.hero}>
            <span aria-hidden="true" className={styles.heroFlower}>✿</span>
            <h1>Your Shopping Bag</h1>
            <p>~ Handcrafted treasures packed with ribbons &amp; care from our Delhi studio ~</p>
          </header>

          {loading && !cart ? <CartSkeleton /> : error && !cart ? (
            <section className={styles.emptyCard} role="status">
              <div className={styles.emptyParcel}><span className={styles.waxSeal}>♡</span><span className={styles.parcelIcon}>🛍️</span><h2>Your bag is taking a little rest</h2><p>We couldn&apos;t load the latest bag details just now. Try again, or browse the shop while we get things ready.</p><button className={styles.browse} type="button" onClick={() => void refresh()}>Try again ↻</button><Link href="/shop" className={styles.secondaryBrowse}>Browse the shop →</Link></div>
            </section>
          ) : items.length === 0 ? (
            <section className={styles.emptyCard}>
              <div className={styles.emptyParcel}>
                <span className={styles.waxSeal} aria-hidden="true">♡</span>
                <div className={styles.parcelIcon} aria-hidden="true"><span>🛍️</span><i /></div>
                <h2>Your shopping bag is waiting for a little magic</h2>
                <p>Choose a handmade treasure and we&apos;ll tuck it in with ribbons and care.</p>
                <div className={styles.emptyActions}><Link href="/shop" className={styles.browse}>Browse the shop <span>→</span></Link><button type="button" className={styles.sampleButton} onClick={() => void addSampleBag()} disabled={sampleBusy || products.length === 0}>{sampleBusy ? "Preparing…" : "Load Sample Bag ✨"}</button></div>
                {products.length === 0 && !loading && <small className={styles.sampleHint}>Sample pieces will appear once the shop catalog is available.</small>}
              </div>
            </section>
          ) : (
            <>
              <div className={styles.bagMeta}><span><strong>{itemCount}</strong> little {itemCount === 1 ? "treasure" : "treasures"} in your bag</span><Link href="/shop">← Continue shopping</Link></div>
              {cart?.clamped && <p className={styles.stockNotice} role="status">A quantity was adjusted to match the available stock.</p>}
              <div className={styles.layout}>
                <section className={styles.lines} aria-label="Bag items">
                  {items.map((item) => {
                    const product = products.find((candidate) => candidate.id === item.productId);
                    return <article className={styles.line} key={item.id}>
                      <Link href={`/product/${item.productSlug}`} className={styles.thumb} aria-label={`View ${item.productName}`}><ProductImage src={item.imageUrl} alt={item.productName} label={item.productName} radius={17} sizes="(max-width: 700px) 84px, 104px" /></Link>
                      <div className={styles.info}><span className={styles.category}>{product?.category.name ?? "Handmade keepsake"}</span><Link href={`/product/${item.productSlug}`} className={styles.name}>{item.productName}</Link><span className={styles.variant}>{item.variantName} · {formatPaise(item.unitPricePaise)} each</span>{item.clamped && <span className={styles.stockNotice}>Only {item.maxQuantity} available</span>}</div>
                      <div className={styles.lineControls}><div className={styles.qty} role="group" aria-label={`Quantity for ${item.productName}`}><button type="button" onClick={() => void changeQuantity(item, item.quantity - 1)} disabled={busyId === item.id || item.quantity <= 1} aria-label={`Decrease ${item.productName} quantity`}>−</button><span aria-live="polite">{item.quantity}</span><button type="button" onClick={() => void changeQuantity(item, item.quantity + 1)} disabled={busyId === item.id || item.quantity >= item.maxQuantity} aria-label={`Increase ${item.productName} quantity`}>+</button></div><strong className={styles.lineTotal}>{formatPaise(item.lineTotalPaise)}</strong><button type="button" className={styles.remove} onClick={() => void remove(item)} disabled={busyId === item.id}>Remove</button></div>
                    </article>;
                  })}

                  <div className={styles.giftNoteCard}><label htmlFor="gift-note"><span>✉</span> Handwritten Gift Note &amp; Wax Seal</label><p>We&apos;ll tuck your message in with the ribbon-tied parcel.</p><textarea id="gift-note" maxLength={500} rows={3} value={giftNote} onChange={(event) => setGiftNote(event.target.value.slice(0, 500))} placeholder="Write a little note for someone special…" /><small>{giftNote.length}/500 · Saved on this device</small></div>
                </section>

                <aside className={styles.summary} aria-label="Order summary">
                  <div className={styles.summaryHeading}><span>KEEPSAKE ORDER TICKET ✨</span><span className={styles.giftBadge}>Gift wrapped</span></div>
                  <div className={styles.ticket}><span className={styles.ticketSeal} aria-hidden="true">♡</span><div className={styles.paperRows}><div><span>Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}</span><strong>{formatPaise(cart?.subtotalPaise)}</strong></div>{discount > 0 && <div><span>Discount{cart?.couponCode ? ` · ${cart.couponCode}` : ""}</span><strong>−{formatPaise(discount)}</strong></div>}<div><span>Same-day via Porter in Delhi</span><strong>{delivery === undefined ? quoteError ? "At checkout" : "Calculating…" : delivery === 0 ? "Free" : formatPaise(delivery)}</strong></div><div className={styles.total}><span>Total</span><strong>{formatPaise(total)}</strong></div></div>
                    <p className={styles.deliveryNote}>Delhi Porter delivery, subject to availability. Final options are confirmed at checkout.</p>
                    <Link href="/checkout" className={styles.checkout}>Proceed to Checkout <span>→</span></Link>
                  </div>
                  <form className={styles.couponRow} onSubmit={apply}><label className="visually-hidden" htmlFor="cart-coupon">Coupon code</label><input id="cart-coupon" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder="Have a little coupon?" autoComplete="off"/><Button type="submit" variant="secondary" loading={couponBusy}>Apply</Button></form>
                  {couponMessage && <p className={`${styles.couponNote} ${couponMessage.ok ? styles.couponOk : styles.couponBad}`} role="status">{couponMessage.text}</p>}
                  {cart?.couponCode && <button className={styles.removeCoupon} type="button" onClick={() => void removeAppliedCoupon()} disabled={couponBusy}>Remove {cart.couponCode} coupon</button>}
                </aside>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function CartSkeleton() {
  return <div className={styles.layout} aria-busy="true"><div className={styles.lines}><Skeleton height={150} radius={28}/><Skeleton height={150} radius={28}/></div><Skeleton height={390} radius={28}/></div>;
}

function WideVines() {
  return <>
    <div className={`${styles.wideVine} ${styles.vineLeft}`} aria-hidden="true"><svg viewBox="0 0 180 430"><path d="M12 0c48 70 8 124 66 185s-10 128 76 245M26 22c58 16 76 48 111 81" fill="none" stroke="#879b74" strokeWidth="4"/><g fill="#9db48b"><ellipse cx="39" cy="70" rx="19" ry="8" transform="rotate(-30 39 70)"/><ellipse cx="62" cy="143" rx="20" ry="8" transform="rotate(35 62 143)"/><ellipse cx="80" cy="236" rx="20" ry="8" transform="rotate(-35 80 236)"/><ellipse cx="106" cy="332" rx="20" ry="8" transform="rotate(32 106 332)"/></g><g fill="#f2b4c6"><circle cx="112" cy="54" r="11"/><circle cx="126" cy="60" r="10"/><circle cx="118" cy="72" r="10"/><circle cx="49" cy="270" r="11"/><circle cx="64" cy="275" r="10"/><circle cx="56" cy="286" r="10"/></g><g fill="#ffe3a1"><circle cx="119" cy="62" r="4"/><circle cx="56" cy="278" r="4"/></g></svg><span>🌷 Hand-twisted in Delhi</span></div>
    <div className={`${styles.wideVine} ${styles.vineRight}`} aria-hidden="true"><svg viewBox="0 0 180 430"><path d="M168 0c-48 70-8 124-66 185s10 128-76 245M154 22C96 38 78 70 43 103" fill="none" stroke="#879b74" strokeWidth="4"/><g fill="#9db48b"><ellipse cx="141" cy="70" rx="19" ry="8" transform="rotate(30 141 70)"/><ellipse cx="118" cy="143" rx="20" ry="8" transform="rotate(-35 118 143)"/><ellipse cx="100" cy="236" rx="20" ry="8" transform="rotate(35 100 236)"/><ellipse cx="74" cy="332" rx="20" ry="8" transform="rotate(-32 74 332)"/></g><g fill="#f2b4c6"><circle cx="68" cy="54" r="11"/><circle cx="54" cy="60" r="10"/><circle cx="62" cy="72" r="10"/><circle cx="130" cy="270" r="11"/><circle cx="115" cy="275" r="10"/><circle cx="123" cy="286" r="10"/></g><g fill="#ffe3a1"><circle cx="61" cy="62" r="4"/><circle cx="123" cy="278" r="4"/></g></svg><span>🎀 Wax-sealed gift wrap</span></div>
  </>;
}
