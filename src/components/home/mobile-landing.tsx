"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { Category, HomeData, Product } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, UserIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist } from "@/components/providers/wishlist";
import { BrandFlowerMark, TerraceGirlAndCat } from "./story-illustrations";
import styles from "./mobile-landing.module.css";

const NAV = [
  { href: "/custom-gifts", label: "Custom Gifts" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track", label: "Track Order" },
];

type Chip = { key: string; label: string; slug?: string };

function pastelFor(cat: Category | { slug: string; name: string }, i: number) {
  const hay = `${cat.slug} ${cat.name}`.toLowerCase();
  if (/(flower|crochet|bouquet|bloom)/.test(hay)) return styles.pastelPink;
  if (/(jewel|resin|accessor|earring|necklace)/.test(hay)) return styles.pastelLavender;
  if (/(craft|art|keychain|charm|stationery)/.test(hay)) return styles.pastelMint;
  if (/(gift|festive|hamper)/.test(hay)) return styles.pastelButter;
  return [styles.pastelPink, styles.pastelLavender, styles.pastelMint, styles.pastelButter][i % 4];
}

function firstInStockVariant(product: Product) {
  return product.variants.find((v) => v.inStock) ?? product.variants[0] ?? null;
}

function Island() {
  const rigRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ id: number; x: number; rot: number } | null>(null);
  const rot = useRef(-28);
  const paused = useRef(false);
  const raf = useRef(0);
  const last = useRef(0);
  const visible = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const setPaused = () => { paused.current = mq.matches || document.hidden || !visible.current; };
    setPaused();
    const onVis = () => setPaused();
    mq.addEventListener?.("change", setPaused);
    document.addEventListener("visibilitychange", onVis);
    const el = viewportRef.current;
    let io: IntersectionObserver | null = null;
    if (el && "IntersectionObserver" in window) {
      io = new IntersectionObserver(([e]) => { visible.current = !!e?.isIntersecting; setPaused(); }, { threshold: 0.1 });
      io.observe(el);
    }
    const tick = (t: number) => {
      if (!last.current) last.current = t;
      const dt = t - last.current;
      last.current = t;
      if (!paused.current && !drag.current) {
        rot.current += dt * 0.008;
        if (rigRef.current) rigRef.current.style.transform = `rotateX(58deg) rotateZ(${rot.current}deg)`;
      }
      raf.current = window.requestAnimationFrame(tick);
    };
    raf.current = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf.current);
      mq.removeEventListener?.("change", setPaused);
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  const onDown = (e: React.PointerEvent) => {
    drag.current = { id: e.pointerId, x: e.clientX, rot: rot.current };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    rot.current = d.rot + (e.clientX - d.x) * 0.35;
    if (rigRef.current) rigRef.current.style.transform = `rotateX(58deg) rotateZ(${rot.current}deg)`;
  };
  const onUp = (e: React.PointerEvent) => { if (drag.current?.id === e.pointerId) drag.current = null; };

  return (
    <div
      ref={viewportRef}
      className={styles.islandViewport}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      aria-hidden="true"
    >
      <div className={styles.islandGlow} />
      <div ref={rigRef} className={styles.islandRig} style={{ transform: "rotateX(58deg) rotateZ(-28deg)" }}>
        <div className={styles.meadow}>
          <div className={styles.path} />
          <div className={styles.pond} />
          <div className={styles.bush} style={{ left: "18%", top: "22%" }} />
          <div className={styles.bush} style={{ right: "20%", top: "28%", transform: "translateZ(10px) scale(0.8)" }} />
          <div className={styles.flowers}>
            <span /><span /><span /><span /><span />
          </div>
          <div className={styles.house}>
            <div className={styles.roof} />
            <div className={styles.wall}><span className={styles.door} /><span className={styles.window} /></div>
          </div>
          <div className={styles.tree}>
            <div className={styles.trunk} />
            <div className={styles.canopy} />
          </div>
          <div className={styles.cloud} style={{ left: "-8%", top: "10%" }} />
          <div className={styles.cloud} style={{ right: "-4%", top: "40%", transform: "translateZ(40px) scale(0.7)" }} />
        </div>
        <div className={styles.earth} />
      </div>
    </div>
  );
}

export function MobileLanding() {
  const { data } = useApi<HomeData>("/api/home");
  const { user } = useAuth();
  const { itemCount, addItem } = useCart();
  const { ids, isSaved, toggle } = useWishlist();
  const { toast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("all");
  const [busy, setBusy] = useState<string | null>(null);
  const [sparkle, setSparkle] = useState<string | null>(null);
  const [plusOne, setPlusOne] = useState<string | null>(null);
  const productsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  const categories = useMemo(() => (data?.categories ?? []).filter((c) => c.productCount > 0 || (data?.categories?.length ?? 0) > 0), [data]);
  const chips: Chip[] = useMemo(() => {
    const base: Chip[] = [{ key: "all", label: "All" }];
    for (const c of categories) base.push({ key: c.slug, label: c.name, slug: c.slug });
    return base;
  }, [categories]);

  const allProducts = useMemo(() => {
    if (!data) return [];
    const seen = new Set<string>();
    const out: Product[] = [];
    for (const list of [data.featured, data.bestsellers, data.newArrivals]) {
      for (const p of list) { if (!seen.has(p.id)) { seen.add(p.id); out.push(p); } }
    }
    return out;
  }, [data]);

  const products = useMemo(() => {
    if (active === "all") return allProducts.slice(0, 8);
    return allProducts.filter((p) => p.category.slug === active).slice(0, 8);
  }, [allProducts, active]);

  const scrollToProducts = useCallback(() => {
    productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const quickAdd = useCallback(async (product: Product) => {
    const variant = firstInStockVariant(product);
    if (!variant) { toast("This piece is out of stock", "error"); return; }
    setBusy(product.id);
    setPlusOne(product.id);
    window.setTimeout(() => setPlusOne((id) => (id === product.id ? null : id)), 380);
    try {
      await addItem(variant.id);
      toast("Yay! Added to your bag ✿");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setBusy(null);
    }
  }, [addItem, toast]);

  const onWish = useCallback(async (product: Product) => {
    try {
      const nowSaved = await toggle({
        id: product.id, name: product.name, slug: product.slug,
        pricePaise: product.price, imageUrl: product.images[0]?.url ?? null,
      });
      if (nowSaved) {
        setSparkle(product.id);
        window.setTimeout(() => setSparkle((id) => (id === product.id ? null : id)), 380);
      }
      toast(nowSaved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (e) { toast(errorMessage(e), "error"); }
  }, [toggle, toast]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Amaira home">
            <span className={styles.brandName}>AMAIRA <BrandFlowerMark size={15} /></span>
            <span className={styles.brandScript}>Handcrafted with love</span>
          </Link>
          <div className={styles.actions}>
            <Link href={user ? "/account" : "/signin"} className={styles.iconBtn} aria-label={user ? "My account" : "Sign in"}>
              <UserIcon size={19} />
            </Link>
            <Link href="/wishlist" className={styles.iconBtn} aria-label={`Wishlist, ${ids.size} items`}>
              <HeartIcon size={19} />
              {ids.size > 0 ? <span className={styles.badge}>{ids.size}</span> : null}
            </Link>
            <Link href="/cart" className={`${styles.iconBtn} ${plusOne ? styles.bagWiggle : ""}`} aria-label={`Shopping bag, ${itemCount} items`}>
              <CartIcon size={19} />
              {itemCount > 0 ? <span className={styles.badge}>{itemCount}</span> : null}
            </Link>
            <button type="button" className={styles.iconBtn} aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
              <MenuIcon size={20} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <>
          <div className={styles.overlay} onClick={() => setMenuOpen(false)} />
          <aside className={styles.drawer} role="dialog" aria-modal="true" aria-label="Menu">
            <div className={styles.drawerHead}>
              <span className={styles.drawerTitle}>Menu</span>
              <button type="button" className={styles.iconBtn} aria-label="Close menu" onClick={() => setMenuOpen(false)}><CloseIcon size={20} /></button>
            </div>
            <nav className={styles.drawerNav}>
              {NAV.map((item) => (
                <Link key={item.href} href={item.href} className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                  <span>{item.label}</span><span aria-hidden="true">→</span>
                </Link>
              ))}
              <Link href={user ? "/account" : "/signin"} className={styles.drawerLink} onClick={() => setMenuOpen(false)}>
                <span>{user ? "My Account" : "Sign in"}</span><span aria-hidden="true">→</span>
              </Link>
            </nav>
            <div className={styles.drawerCounts}>
              <Link href="/wishlist" className={styles.countPill} onClick={() => setMenuOpen(false)}><HeartIcon size={16} /> Wishlist ({ids.size})</Link>
              <Link href="/cart" className={styles.countPill} onClick={() => setMenuOpen(false)}><CartIcon size={16} /> Bag ({itemCount})</Link>
            </div>
          </aside>
        </>
      ) : null}

      <main className={styles.main}>
        <section className={styles.hero} aria-label="Welcome">
          <div className={styles.heroTop}>
            <div className={styles.titleWrap}>
              <p className={styles.kicker}>Delhi handmade</p>
              <h1 className={styles.title}>Find something made <em>just for you</em></h1>
              <p className={styles.subtitle}>Handmade gifts, made with love in Delhi</p>
            </div>
            <div className={styles.mascot}>
              <div className={styles.speech} aria-hidden="true">Hi! ♡</div>
              <div className={styles.mascotArt}><TerraceGirlAndCat showSpeechBubble={false} /></div>
            </div>
          </div>

          <Island />

          <button type="button" className={styles.shopNow} onClick={scrollToProducts}>
            <span>Shop Now</span><span aria-hidden="true">→</span>
          </button>
        </section>

        {chips.length > 1 ? (
          <div className={styles.studios} aria-label="Studios">
            {chips.filter((c) => c.key !== "all").slice(0, 4).map((c, i) => {
              const cat = categories.find((x) => x.slug === c.slug);
              const tone = cat ? pastelFor(cat, i) : styles.pastelButter;
              return (
                <button key={c.key} type="button" className={`${styles.studioBtn} ${tone}`} onClick={() => { setActive(c.key); scrollToProducts(); }}>
                  {c.label}
                </button>
              );
            })}
          </div>
        ) : null}

        {chips.length > 1 ? (
          <nav className={styles.chips} aria-label="Categories">
            {chips.map((c, i) => {
              const cat = categories.find((x) => x.slug === c.slug);
              const tone = cat ? pastelFor(cat, i) : styles.pastelButter;
              const selected = active === c.key;
              return (
                <button
                  key={c.key}
                  type="button"
                  className={`${styles.chip} ${tone} ${selected ? styles.chipActive : ""}`}
                  onClick={() => { setActive(c.key); scrollToProducts(); }}
                  aria-pressed={selected}
                >
                  {c.label}
                </button>
              );
            })}
          </nav>
        ) : null}

        <section ref={productsRef} className={styles.products} aria-label="Products">
          <div className={styles.productsHead}>
            <h2 className={styles.productsTitle}>Little treasures</h2>
            <Link href="/shop" className={styles.seeAll}>See all</Link>
          </div>
          {products.length > 0 ? (
            <div className={styles.grid}>
              {products.map((product) => {
                const saved = isSaved(product.id);
                const cat = product.category;
                const tone = pastelFor(cat, 0);
                return (
                  <article key={product.id} className={`${styles.card} ${tone}`}>
                    <div className={styles.media}>
                      <Link href={`/product/${product.slug}`} className={styles.mediaLink} aria-label={`View ${product.name}`}>
                        <ProductImage src={product.images[0]?.url ?? null} alt={product.images[0]?.alt ?? product.name} label={product.name} radius={16} sizes="(max-width: 767px) 45vw, 240px" />
                      </Link>
                      <button
                        type="button"
                        className={`${styles.wishBtn} ${saved ? styles.wishSaved : ""} ${sparkle === product.id ? styles.sparkle : ""}`}
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                        onClick={() => void onWish(product)}
                      >
                        <HeartIcon size={18} filled={saved} />
                        {sparkle === product.id ? <span className={styles.sparkleDot} aria-hidden="true" /> : null}
                      </button>
                    </div>
                    <div className={styles.body}>
                      <span className={styles.cat}>{cat.name}</span>
                      <Link href={`/product/${product.slug}`} className={styles.name}>{product.name.replace(/^\[DEMO\]\s*/i, "")}</Link>
                      <div className={styles.meta}>
                        <span className={styles.price}>{formatPaise(product.price)}</span>
                        <span className={product.inStock ? styles.stock : styles.stockOut}>{product.inStock ? "In stock" : "Out of stock"}</span>
                      </div>
                      <div className={styles.addWrap}>
                        <button
                          type="button"
                          className={styles.addBtn}
                          disabled={!product.inStock || busy === product.id}
                          onClick={() => void quickAdd(product)}
                        >
                          {!product.inStock ? "Out of stock" : busy === product.id ? "Adding?" : "+ Add to Bag"}
                        </button>
                        {plusOne === product.id ? <span className={styles.plusOne} aria-hidden="true">+1</span> : null}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </section>

        <p className={styles.friendlyNote}>Tap a treasure to see its story ✿</p>
      </main>
    </div>
  );
}

