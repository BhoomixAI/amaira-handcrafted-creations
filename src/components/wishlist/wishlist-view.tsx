"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { Product, ProductDetailResponse, ProductListResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import type { WishlistDisplayItem } from "@/components/providers/wishlist";
import { useWishlist } from "@/components/providers/wishlist";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { ProductImage } from "@/components/product-image";
import { CloudLayer, CornerAccents, CrafterMascotArt, PetalField } from "@/components/home/store-illustrations";
import styles from "./wishlist.module.css";

const starterIdeas = [
  { title: "Forever Tulip Bouquet", hints: ["tulip", "bouquet", "flower"] },
  { title: "Pressed Flower Resin Locket", hints: ["pressed", "resin", "locket", "pendant"] },
  { title: "Pastel Bunny Amigurumi", hints: ["bunny", "amigurumi", "plush"] },
] as const;

function productFor(item: WishlistDisplayItem, products: Product[]) {
  return products.find((product) => product.id === item.productId) ?? null;
}

export function WishlistView() {
  const { items, loading, toggle } = useWishlist();
  const { user } = useAuth();
  const { addItem } = useCart();
  const { toast } = useToast();
  const { data: productResponse } = useApi<ProductListResponse>("/api/products?limit=100");
  const products = productResponse?.data ?? [];
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAll, setBusyAll] = useState(false);

  const suggestions = useMemo(() => starterIdeas.map((idea) => {
    const product = products.find((candidate) => {
      const text = `${candidate.name} ${candidate.category.name} ${candidate.category.slug}`.toLowerCase();
      return idea.hints.some((hint) => text.includes(hint));
    });
    return { ...idea, product: product ?? null };
  }).filter((idea) => idea.product && !items.some((item) => item.productId === idea.product!.id)), [products, items]);

  async function moveToBag(item: WishlistDisplayItem) {
    if (!item.isActive) return;
    setBusyId(item.productId);
    try {
      const detail = await api.get<ProductDetailResponse>(`/api/products/${encodeURIComponent(item.slug)}`);
      const variant = detail.product.variants.find((entry) => entry.inStock) ?? detail.product.variants[0];
      if (!variant) throw new Error("This piece is currently unavailable.");
      await addItem(variant.id);
      toast(`${item.name} is in your bag ♡`);
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  async function moveAllToBag() {
    const available = items.filter((item) => item.isActive);
    if (!available.length) return;
    setBusyAll(true);
    let moved = 0;
    try {
      for (const item of available) {
        const detail = await api.get<ProductDetailResponse>(`/api/products/${encodeURIComponent(item.slug)}`);
        const variant = detail.product.variants.find((entry) => entry.inStock) ?? detail.product.variants[0];
        if (variant) {
          await addItem(variant.id);
          moved += 1;
        }
      }
      toast(moved ? `${moved} ${moved === 1 ? "treasure" : "treasures"} moved to your bag ♡` : "No saved pieces are available right now.", moved ? "success" : "info");
    } catch (error) {
      toast(moved ? `${moved} items moved. ${errorMessage(error)}` : errorMessage(error), "error");
    } finally {
      setBusyAll(false);
    }
  }

  async function saveSuggestion(product: Product) {
    setBusyId(product.id);
    try {
      await toggle({ id: product.id, name: product.name, slug: product.slug, pricePaise: product.price, imageUrl: product.images[0]?.url ?? null });
      toast("Tucked into your keepsake board ♡");
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.sky}>
        <div className={styles.atmosphere} aria-hidden="true"><CloudLayer /><PetalField /><CornerAccents /></div>
        <svg className={`${styles.wideVine} ${styles.vineLeft}`} viewBox="0 0 180 420" aria-hidden="true"><path d="M12 0C60 65 17 133 78 188s-13 111 73 232M24 24C86 32 105 61 140 93" fill="none" stroke="#8b9b79" strokeWidth="4" strokeLinecap="round"/><g fill="#9cb48a"><ellipse cx="38" cy="72" rx="19" ry="8" transform="rotate(-35 38 72)"/><ellipse cx="59" cy="135" rx="20" ry="8" transform="rotate(35 59 135)"/><ellipse cx="81" cy="226" rx="20" ry="8" transform="rotate(-35 81 226)"/><ellipse cx="104" cy="305" rx="21" ry="8" transform="rotate(36 104 305)"/></g><g fill="#efb1c4"><circle cx="112" cy="55" r="11"/><circle cx="127" cy="58" r="10"/><circle cx="120" cy="71" r="10"/><circle cx="49" cy="245" r="12"/><circle cx="65" cy="248" r="10"/><circle cx="57" cy="261" r="10"/></g><g fill="#ffe2a0"><circle cx="120" cy="62" r="4"/><circle cx="57" cy="251" r="4"/></g></svg>
        <svg className={`${styles.wideVine} ${styles.vineRight}`} viewBox="0 0 180 420" aria-hidden="true"><path d="M168 0c-48 65-5 133-66 188s13 111-73 232M156 24C94 32 75 61 40 93" fill="none" stroke="#8b9b79" strokeWidth="4" strokeLinecap="round"/><g fill="#9cb48a"><ellipse cx="142" cy="72" rx="19" ry="8" transform="rotate(35 142 72)"/><ellipse cx="121" cy="135" rx="20" ry="8" transform="rotate(-35 121 135)"/><ellipse cx="99" cy="226" rx="20" ry="8" transform="rotate(35 99 226)"/><ellipse cx="76" cy="305" rx="21" ry="8" transform="rotate(-36 76 305)"/></g><g fill="#efb1c4"><circle cx="68" cy="55" r="11"/><circle cx="53" cy="58" r="10"/><circle cx="60" cy="71" r="10"/><circle cx="131" cy="245" r="12"/><circle cx="115" cy="248" r="10"/><circle cx="123" cy="261" r="10"/></g><g fill="#ffe2a0"><circle cx="60" cy="62" r="4"/><circle cx="123" cy="251" r="4"/></g></svg>
        <div className={`${styles.wideCharm} ${styles.leftCharm}`} aria-hidden="true">🌸 Saved with love</div>
        <div className={`${styles.wideCharm} ${styles.rightCharm}`} aria-hidden="true">🎀 Ready to gift wrap</div>
        <section className={styles.content}>
          <header className={styles.hero}>
            <span className={styles.heroFlower} aria-hidden="true">✿</span>
            <h1>Your Keepsake Wishlist</h1>
            <p>~ Treasures you&apos;ve pinned for sunny days &amp; thoughtful gifting ~</p>
          </header>

          {!user && <div className={styles.syncBar}>♡ <span>Saved on this device · Sign in to keep your moodboard everywhere</span><Link href="/signin?next=/wishlist">Sign in</Link></div>}

          {loading && items.length === 0 ? (
            <div className={styles.grid} aria-busy="true">{[0, 1, 2].map((index) => <div className={styles.skeleton} key={index} />)}</div>
          ) : items.length === 0 ? (
            <section className={styles.emptyCard}>
              <div className={styles.locket}>
                <span className={styles.waxSeal} aria-hidden="true">♡</span>
                <div className={styles.parchment}>
                  <div className={styles.ribbon} aria-hidden="true"><i /><b /><i /></div>
                  <div className={styles.mascot}><CrafterMascotArt /></div>
                  <h2>Nothing saved yet</h2>
                  <p>Tap the heart on any handmade treasure and I&apos;ll tuck it safely right here! ♡</p>
                  <Link href="/shop" className={styles.browse}>Browse the shop <span>→</span></Link>
                </div>
              </div>
              <div className={styles.starterHeading}><span>✿</span><h3>Three little treasures to start</h3><span>✿</span></div>
              <StarterStrip ideas={starterIdeas.map((idea) => ({ ...idea, product: products.find((candidate) => idea.hints.some((hint) => `${candidate.name} ${candidate.category.name} ${candidate.category.slug}`.toLowerCase().includes(hint))) ?? null }))} busyId={busyId} onSave={saveSuggestion} />
            </section>
          ) : (
            <>
              <div className={styles.summary}><span><strong>{items.length}</strong> {items.length === 1 ? "keepsake" : "keepsakes"} saved for later</span><button onClick={() => void moveAllToBag()} disabled={busyAll || !items.some((item) => item.isActive)}>{busyAll ? "Moving…" : "Move All to Bag ✨"}</button></div>
              <div className={styles.grid}>
                {items.map((item) => {
                  const product = productFor(item, products);
                  return <article className={styles.item} key={item.productId}>
                    <div className={styles.artFrame}>
                      {item.isActive ? <Link href={`/product/${item.slug}`} className={styles.imageLink} aria-label={`View ${item.name}`}><ProductImage src={item.imageUrl} alt={item.name} label={item.name} radius={18} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 350px" /></Link> : <div className={styles.imageLink}><ProductImage src={item.imageUrl} alt={item.name} label={item.name} radius={18} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 350px" /></div>}
                      <button className={styles.remove} type="button" aria-label={`Remove ${item.name} from wishlist`} disabled={busyId === item.productId} onClick={() => void removeSaved(item, toggle, toast, setBusyId)}><span>♥</span></button>
                      <span className={styles.frameCaption}>A little thing to love ♡</span>
                    </div>
                    <div className={styles.itemInfo}>
                      <span className={styles.category}>{product?.category.name ?? "Handmade keepsake"}</span>
                      {item.isActive ? <Link href={`/product/${item.slug}`} className={styles.name}>{item.name}</Link> : <span className={styles.name}>{item.name}</span>}
                      {!item.isActive && <span className={styles.unavailable}>No longer available</span>}
                      <div className={styles.itemBottom}><strong>{formatPaise(item.pricePaise)}</strong><button type="button" onClick={() => void moveToBag(item)} disabled={!item.isActive || busyId === item.productId}>{busyId === item.productId ? "Adding…" : "+ Move to Bag"}</button></div>
                    </div>
                  </article>;
                })}
              </div>
              <section className={styles.picks}><div className={styles.picksHeading}><span>✿ Curated with love ✿</span><h2>Curated Picks You Might Love</h2></div><StarterStrip ideas={suggestions} busyId={busyId} onSave={saveSuggestion} /></section>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

async function removeSaved(item: WishlistDisplayItem, toggle: ReturnType<typeof useWishlist>["toggle"], toast: ReturnType<typeof useToast>["toast"], setBusyId: (id: string | null) => void) {
  setBusyId(item.productId);
  try {
    await toggle({ id: item.productId, name: item.name, slug: item.slug, pricePaise: item.pricePaise, imageUrl: item.imageUrl });
    toast("Removed from your keepsake board");
  } catch (error) {
    toast(errorMessage(error), "error");
  } finally {
    setBusyId(null);
  }
}

function StarterStrip({ ideas, busyId, onSave }: { ideas: { title: string; product: Product | null }[]; busyId: string | null; onSave: (product: Product) => void }) {
  return <div className={styles.starterGrid}>{ideas.map((idea) => idea.product ? <article className={styles.starterCard} key={idea.title}>
    <div className={styles.starterImage}><ProductImage src={idea.product.images[0]?.url} alt={idea.product.name} label={idea.product.name} radius={14} sizes="160px" /></div>
    <div><span>{idea.product.category.name}</span><h4>{idea.product.name}</h4><strong>{formatPaise(idea.product.price)}</strong></div>
    <button type="button" disabled={busyId === idea.product.id} onClick={() => onSave(idea.product!)} aria-label={`Save ${idea.product.name}`}>♡</button>
  </article> : <Link className={styles.starterFallback} href="/shop" key={idea.title}><span>✿</span><strong>{idea.title}</strong><small>Find it in the shop →</small></Link>)}</div>;
}
