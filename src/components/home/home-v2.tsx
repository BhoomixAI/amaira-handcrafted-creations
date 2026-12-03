"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { homeConfig, type OccasionFilter } from "@/config/home";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { Category, Product, ProductListResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { HeartIcon } from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist, type WishlistDisplayItem } from "@/components/providers/wishlist";
import { HomeIcon } from "./home-v2-icons";
import { BrandFlowerMark } from "./story-illustrations";
import styles from "./home-v2.module.css";

const PRIMARY_LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/custom-gifts", label: "Custom Gifts" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track", label: "Track Order" },
];

const FOOTER_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/custom-gifts", label: "Custom Gifts" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track", label: "Track Order" },
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/contact", label: "Contact" },
];

const MENU_LINKS = [
  ...PRIMARY_LINKS.filter((link) => link.href !== "/"),
  { href: "/refund-policy", label: "Refund Policy" },
  { href: "/shipping-policy", label: "Shipping Policy" },
  { href: "/contact", label: "Contact" },
];

const NEW_PRODUCT_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

type DrawerName = "menu" | "bag" | "wishlist";

type Petal = {
  left: string;
  duration: string;
  delay: string;
  kind: "petal" | "flower";
  size: number;
};

const PETALS: Petal[] = [
  { left: "7%", duration: "13s", delay: "0s", kind: "petal", size: 16 },
  { left: "22%", duration: "16s", delay: "2.5s", kind: "flower", size: 18 },
  { left: "41%", duration: "14.5s", delay: "5s", kind: "petal", size: 14 },
  { left: "63%", duration: "17.5s", delay: "1.2s", kind: "flower", size: 17 },
  { left: "79%", duration: "12.5s", delay: "3.8s", kind: "petal", size: 15 },
  { left: "91%", duration: "15.5s", delay: "6.4s", kind: "flower", size: 16 },
];

function isNewProduct(product: Product): boolean {
  if (!product.createdAt) return false;
  const created = new Date(product.createdAt).getTime();
  if (Number.isNaN(created)) return false;
  return Date.now() - created <= NEW_PRODUCT_WINDOW_MS;
}

function firstVariant(product: Product) {
  return product.variants.find((variant) => variant.inStock) ?? product.variants[0] ?? null;
}

function matchesOccasion(product: Product, occasion: OccasionFilter): boolean {
  if (occasion.maxPaise !== undefined) return product.price <= occasion.maxPaise;

  const tags = new Set(product.tags.map((tag) => tag.toLowerCase()));
  const tagMatch = occasion.tags?.some((tag) => tags.has(tag.toLowerCase())) ?? false;
  const categoryMatch =
    (occasion.categories?.includes(product.category.slug) ?? false) ||
    (occasion.categories?.includes(product.category.name.toLowerCase()) ?? false);

  return tagMatch || categoryMatch;
}

function buildCustomGiftsHref(name: string, note: string): string {
  const params = new URLSearchParams();
  if (name.trim()) params.set("recipient", name.trim());
  if (note.trim()) params.set("note", note.trim());
  const query = params.toString();
  return query ? `/custom-gifts?${query}` : "/custom-gifts";
}

function RibbonHeading({
  children,
  id,
  viewBox = "0 0 210 12",
  path = "M3 7 Q 55 2, 105 7 T 207 6",
}: {
  children: React.ReactNode;
  id?: string;
  viewBox?: string;
  path?: string;
}) {
  return (
    <h2 id={id} className={styles.ribbonHeading}>
      {children}
      <svg className={styles.ribbonUnderline} viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
        <path className={styles.ribbonPath} d={path} />
      </svg>
    </h2>
  );
}

function FallingPetals() {
  return (
    <div className={styles.petals} aria-hidden="true">
      {PETALS.map((petal, index) =>
        petal.kind === "petal" ? (
          <svg
            key={index}
            className={styles.fallingItem}
            style={{ left: petal.left, animationDuration: petal.duration, animationDelay: petal.delay }}
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M12 2C7 6 5 13 12 21C19 13 17 6 12 2Z" fill="#F6B8CA" opacity="0.85" />
          </svg>
        ) : (
          <svg
            key={index}
            className={styles.fallingItem}
            style={{ left: petal.left, animationDuration: petal.duration, animationDelay: petal.delay }}
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle cx="12" cy="6" r="3.5" fill="#F8C6D4" />
            <circle cx="17.5" cy="10.2" r="3.5" fill="#F4A8BE" />
            <circle cx="15.4" cy="16.8" r="3.5" fill="#F8C6D4" />
            <circle cx="8.6" cy="16.8" r="3.5" fill="#F4A8BE" />
            <circle cx="6.5" cy="10.2" r="3.5" fill="#F8C6D4" />
            <circle cx="12" cy="12" r="2.3" fill="#FDE6A8" />
          </svg>
        ),
      )}
    </div>
  );
}

function HomeProductCard({
  product,
  saved,
  popping,
  busy,
  onWishlist,
  onAdd,
}: {
  product: Product;
  saved: boolean;
  popping: boolean;
  busy: boolean;
  onWishlist: (product: Product) => void;
  onAdd: (product: Product, source: HTMLElement | null) => void;
}) {
  const imageRef = useRef<HTMLDivElement>(null);
  const image = product.images[0];
  const badge = product.isBestseller ? "Bestseller" : isNewProduct(product) ? "New" : null;

  return (
    <article className={styles.productCard}>
      <div>
        <div className={styles.productMedia} ref={imageRef}>
          <Link
            href={`/product/${product.slug}`}
            aria-label={`View ${product.name}`}
            className={styles.productImageLink}
          >
            <ProductImage
              src={image?.url ?? null}
              alt={image?.alt ?? product.name}
              label={product.name}
              sizes="(max-width: 767px) 45vw, 240px"
              radius={16}
            />
          </Link>
          {badge ? <span className={styles.productBadge}>{badge}</span> : null}
          <button
            type="button"
            className={`${styles.heartButton} ${saved ? styles.heartSaved : ""} ${popping ? styles.heartPop : ""}`}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={saved}
            onClick={() => onWishlist(product)}
          >
            <HeartIcon size={19} filled={saved} />
          </button>
        </div>

        <div className={styles.productInfo}>
          <span className={styles.productCategory}>{product.category.name}</span>
          <Link href={`/product/${product.slug}`} className={styles.productName}>
            {product.name}
          </Link>
          <p className={styles.productPrice}>{formatPaise(product.price)}</p>
        </div>
      </div>

      <button
        type="button"
        className={styles.addButton}
        onClick={() => onAdd(product, imageRef.current)}
        disabled={busy}
      >
        {busy ? "Adding..." : "Add to Bag"}
      </button>
    </article>
  );
}

export function HomeV2() {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const bagButtonRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { data: productData, loading: productsLoading } = useApi<ProductListResponse>("/api/products?limit=100");
  const { data: categoryData } = useApi<Category[]>("/api/categories");
  const { cart, itemCount, addItem, setQuantity, removeItem } = useCart();
  const { items: wishlistItems, isSaved, toggle } = useWishlist();
  const { toast } = useToast();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [drawer, setDrawer] = useState<DrawerName | null>(null);
  const [activeOccasion, setActiveOccasion] = useState("all");
  const [giftName, setGiftName] = useState("");
  const [giftNote, setGiftNote] = useState("");
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState("");
  const [busyProduct, setBusyProduct] = useState<string | null>(null);
  const [poppingProduct, setPoppingProduct] = useState<string | null>(null);

  const products = useMemo(() => productData?.data ?? [], [productData]);
  const categories = useMemo(() => categoryData ?? [], [categoryData]);
  const hasBestsellers = products.some((product) => product.isBestseller);
  const activeOccasionFilter =
    homeConfig.occasions.find((occasion) => occasion.id === activeOccasion) ?? homeConfig.occasions[0];
  const showingBestsellers = activeOccasion === "all" && hasBestsellers;
  const gridTitle = showingBestsellers ? "Bestsellers" : "Handmade favourites";

  const filteredProducts = useMemo(() => {
    const matching =
      activeOccasionFilter.id === "all"
        ? products
        : products.filter((product) => matchesOccasion(product, activeOccasionFilter));
    const base = showingBestsellers
      ? matching.filter((product) => product.isBestseller)
      : matching;
    return base.slice(0, 8);
  }, [activeOccasionFilter, products, showingBestsellers]);

  const polaroids = useMemo(() => {
    return categories.slice(0, 4).map((category) => {
      const product = products.find(
        (item) => item.category.slug === category.slug && item.images[0]?.url,
      );
      return {
        category,
        imageUrl: product?.images[0]?.url ?? null,
      };
    });
  }, [categories, products]);

  const whyImages = useMemo(() => products.slice(0, 4), [products]);
  const instagramProducts = useMemo(() => products.slice(0, 6), [products]);
  const customiseImage = products[0]?.images[0]?.url ?? null;
  const customGiftHref = buildCustomGiftsHref(giftName, giftNote);
  const whatsappDigits = homeConfig.whatsappNumber.replace(/\D/g, "");
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(homeConfig.whatsappMessage)}`;

  const flyToBag = useCallback((source: HTMLElement | null, target: HTMLElement | null) => {
    if (!source || !target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sourceRect = source.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const clone = document.createElement("div");
    clone.className = styles.flyClone;
    clone.style.left = `${sourceRect.left}px`;
    clone.style.top = `${sourceRect.top}px`;
    clone.style.width = `${sourceRect.width}px`;
    clone.style.height = `${sourceRect.height}px`;

    const image = source.querySelector("img");
    if (image) {
      clone.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
      clone.style.backgroundSize = "cover";
      clone.style.backgroundPosition = "center";
    }

    document.body.appendChild(clone);

    const dx =
      targetRect.left + targetRect.width / 2 - (sourceRect.left + sourceRect.width / 2);
    const dy =
      targetRect.top + targetRect.height / 2 - (sourceRect.top + sourceRect.height / 2);

    requestAnimationFrame(() => {
      clone.style.transform = `translate(${dx}px, ${dy}px) scale(0.14)`;
      clone.style.opacity = "0.2";
    });

    window.setTimeout(() => clone.remove(), 570);
  }, []);

  const addProductToBag = useCallback(
    async (product: Product, source: HTMLElement | null) => {
      const variant = firstVariant(product);
      if (!variant) {
        toast("This piece is out of stock", "error");
        return;
      }

      setBusyProduct(product.id);
      try {
        await addItem(variant.id);
        flyToBag(source, bagButtonRef.current);
        toast("Added to your bag ✿");
      } catch (error) {
        toast(errorMessage(error), "error");
      } finally {
        setBusyProduct(null);
      }
    },
    [addItem, flyToBag, toast],
  );

  const handleWishlist = useCallback(
    async (product: Product) => {
      const wasSaved = isSaved(product.id);
      try {
        const nowSaved = await toggle({
          id: product.id,
          name: product.name,
          slug: product.slug,
          pricePaise: product.price,
          imageUrl: product.images[0]?.url ?? null,
        });
        if (nowSaved) {
          setPoppingProduct(product.id);
          window.setTimeout(() => setPoppingProduct(null), 380);
        }
        toast(nowSaved ? "Saved to wishlist ♡" : "Removed from wishlist");
      } catch (error) {
        toast(errorMessage(error), "error");
        if (wasSaved) setPoppingProduct(null);
      }
    },
    [isSaved, toggle, toast],
  );

  const handleWishlistAdd = useCallback(
    async (item: WishlistDisplayItem) => {
      const product = products.find((entry) => entry.id === item.productId);
      if (!product) {
        toast("This piece is no longer available", "error");
        return;
      }
      await addProductToBag(product, null);
    },
    [addProductToBag, products, toast],
  );

  const changeQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        if (quantity <= 0) await removeItem(itemId);
        else await setQuantity(itemId, quantity);
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    },
    [removeItem, setQuantity, toast],
  );

  const submitSearch = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const query = searchTerm.trim();
      router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
      setSearchOpen(false);
    },
    [router, searchTerm],
  );

  const checkPincode = useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const digits = pincode.replace(/\D/g, "").slice(0, 6);
      setPincode(digits);
      if (digits.length !== 6) {
        setPincodeResult("Please enter a valid 6-digit pin code.");
        return;
      }
      const available = homeConfig.sameDayPincodes.includes(digits);
      setPincodeResult(
        available
          ? `${homeConfig.sameDayPincodeMessage} ${digits} ♡`
          : `${homeConfig.standardPincodeMessage} ${digits} ✿`,
      );
    },
    [pincode],
  );

  useEffect(() => {
    if (!searchOpen) return;
    searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!drawer) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawer(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawer]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add(styles.isVisible));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(styles.isVisible);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const openDrawer = useCallback((name: DrawerName) => {
    setSearchOpen(false);
    setDrawer(name);
  }, []);

  return (
    <div className={styles.page} ref={rootRef}>
      <FallingPetals />

      <div className={styles.announcement} role="note">
        {homeConfig.announcement}
      </div>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Amaira home">
            <span className={styles.brandName}>AMAIRA</span>
            <BrandFlowerMark size={17} />
          </Link>

          <nav className={styles.nav} aria-label="Primary navigation">
            {PRIMARY_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className={styles.navLink}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="Search products"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((open) => !open)}
            >
              <HomeIcon name="search" size={19} />
            </button>

            <button
              type="button"
              className={`${styles.iconButton} ${styles.desktopWishlist}`}
              aria-label={`Wishlist, ${wishlistItems.length} items`}
              onClick={() => openDrawer("wishlist")}
            >
              <HomeIcon name="heart" size={19} />
              {wishlistItems.length > 0 ? <span className={styles.badge}>{wishlistItems.length}</span> : null}
            </button>

            <button
              ref={bagButtonRef}
              type="button"
              className={styles.iconButton}
              aria-label={`Shopping bag, ${itemCount} items`}
              onClick={() => openDrawer("bag")}
            >
              <HomeIcon name="bag" size={19} />
              {itemCount > 0 ? <span className={styles.badge}>{itemCount}</span> : null}
            </button>

            <button
              type="button"
              className={`${styles.iconButton} ${styles.menuButton}`}
              aria-label="Open menu"
              onClick={() => openDrawer("menu")}
            >
              <HomeIcon name="menu" size={20} />
            </button>
          </div>
        </div>

        <div className={`${styles.searchBar} ${searchOpen ? styles.searchBarOpen : ""}`}>
          <form className={styles.searchInner} role="search" onSubmit={submitSearch}>
            <label htmlFor="home-v2-search" className={styles.srOnly}>
              Search products
            </label>
            <input
              ref={searchInputRef}
              id="home-v2-search"
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search bouquets, charms, evil-eye..."
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchSubmit}>
              Search
            </button>
            <button type="button" className={styles.searchClose} onClick={() => setSearchOpen(false)}>
              Close
            </button>
          </form>
        </div>
      </header>

      <main id="top" className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.heroNote}>made by hand ♡</p>
              <h1 className={styles.heroTitle}>Handmade gifts, made with love</h1>
              <p className={styles.heroSub}>Little treasures for every occasion, crafted in Delhi</p>
              <div className={styles.heroActions}>
                <Link href="/shop" className={styles.btnPrimary}>
                  Shop Now
                </Link>
                <Link href="/custom-gifts" className={styles.btnSecondary}>
                  <span>Custom Gift</span>
                  <span aria-hidden="true">✨</span>
                </Link>
              </div>
            </div>

            <div className={styles.polaroidGrid}>
              {polaroids.map(({ category, imageUrl }, index) => (
                <div className={styles.polaroidSlot} key={category.id}>
                  <Link
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    className={`${styles.polaroidCard} ${styles[`tilt${index + 1}`]}`}
                  >
                    <span className={`${styles.washi} ${index % 2 === 1 ? styles.washiAlt : ""}`} />
                    <span className={styles.polaroidImage}>
                      <ProductImage
                        src={imageUrl}
                        alt={category.name}
                        label={category.name}
                        sizes="(max-width: 767px) 45vw, 220px"
                        radius={10}
                      />
                    </span>
                    <span className={styles.polaroidLabel}>
                      <span className={styles.sticker}>{category.name}</span>
                    </span>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.reveal}`} data-reveal aria-labelledby="occasion-heading">
          <div className={styles.sectionTitleBlock}>
            <RibbonHeading id="occasion-heading">Shop by occasion</RibbonHeading>
          </div>

          <div className={styles.occasionRow}>
            {homeConfig.occasions.map((occasion) => {
              const active = activeOccasion === occasion.id;
              return (
                <button
                  key={occasion.id}
                  type="button"
                  className={`${styles.occasionButton} ${active ? styles.occasionActive : ""}`}
                  aria-pressed={active}
                  onClick={() => setActiveOccasion(occasion.id)}
                >
                  <span className={styles.occasionIcon}>
                    <HomeIcon name={occasion.icon} size={20} />
                  </span>
                  <span className={styles.occasionLabel}>{occasion.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          id="favourites"
          className={`${styles.section} ${styles.reveal}`}
          data-reveal
          aria-labelledby="favourites-heading"
        >
          <div className={styles.sectionHead}>
            <div>
              <RibbonHeading id="favourites-heading">{gridTitle}</RibbonHeading>
              <p className={styles.sectionNote}>
                {activeOccasion === "all"
                  ? showingBestsellers
                    ? "Our most-loved handmade pieces"
                    : "Showing all handmade treasures"
                  : `Showing ${activeOccasionFilter.label.toLowerCase()} picks`}
              </p>
            </div>
            {activeOccasion !== "all" ? (
              <button type="button" className={styles.resetButton} onClick={() => setActiveOccasion("all")}>
                Show all gifts ✕
              </button>
            ) : null}
          </div>

          <div className={styles.productGrid}>
            {productsLoading
              ? Array.from({ length: 8 }).map((_, index) => <div key={index} className={styles.productSkeleton} />)
              : filteredProducts.map((product) => (
                  <HomeProductCard
                    key={product.id}
                    product={product}
                    saved={isSaved(product.id)}
                    popping={poppingProduct === product.id}
                    busy={busyProduct === product.id}
                    onWishlist={handleWishlist}
                    onAdd={addProductToBag}
                  />
                ))}

            {!productsLoading && filteredProducts.length === 0 ? (
              <div className={styles.emptyState}>
                <p className={styles.emptyScript}>No matching handmade treasures found ♡</p>
                <button type="button" className={styles.resetButton} onClick={() => setActiveOccasion("all")}>
                  Show all gifts
                </button>
              </div>
            ) : null}
          </div>

          <div className={styles.centerAction}>
            <Link href="/shop" className={styles.btnSecondary}>
              <span>View all gifts</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section
          id="trust-delivery"
          className={`${styles.section} ${styles.reveal}`}
          data-reveal
          aria-label="Shop assurances and Delhi delivery check"
        >
          <div className={styles.trustCard}>
            <div className={styles.trustLines}>
              {homeConfig.trustLines.map((line) => (
                <span className={styles.trustLine} key={line}>
                  <span className={styles.trustDot}>✦</span>
                  {line}
                </span>
              ))}
            </div>

            <div className={styles.pincodeRow}>
              <label htmlFor="home-v2-pincode" className={styles.pincodeLabel}>
                Check same-day Porter delivery in Delhi:
              </label>
              <form className={styles.pincodeForm} onSubmit={checkPincode}>
                <input
                  id="home-v2-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pincode}
                  onChange={(event) => setPincode(event.target.value.replace(/[^0-9]/g, "").slice(0, 6))}
                  placeholder="1100xx"
                  className={styles.pincodeInput}
                />
                <button type="submit" className={styles.pincodeButton}>
                  Check
                </button>
              </form>
              <p className={styles.pincodeResult} aria-live="polite">
                {pincodeResult}
              </p>
            </div>
          </div>
        </section>

        <section
          id="customise"
          className={`${styles.section} ${styles.reveal}`}
          data-reveal
          aria-labelledby="customise-heading"
        >
          <div className={styles.customiseCard}>
            <div className={styles.customiseVisual}>
              <span className={styles.washi} />
              <div className={styles.customiseImage}>
                <ProductImage
                  src={customiseImage}
                  alt="A handmade gift from Amaira"
                  label="Custom gift"
                  sizes="(max-width: 767px) 80vw, 320px"
                  radius={20}
                />
              </div>

              <div className={styles.tagPreview}>
                <span className={styles.tagLabel}>Live Gift-Tag Preview</span>
                <p className={styles.tagRecipient}>
                  For: {giftName.trim() || "Someone Special"} ♡
                </p>
                <p className={styles.tagMessage}>
                  “{giftNote.trim() || "Made with love, just for you"}”
                </p>
              </div>
            </div>

            <div className={styles.customiseCopy}>
              <span className={styles.customiseNote}>personal touches ♡</span>
              <RibbonHeading id="customise-heading">Customise your gift</RibbonHeading>
              <p className={styles.customiseText}>
                Add a name, a message or a handwritten note ♡
              </p>

              <div className={styles.customiseInputs}>
                <label className={styles.srOnly} htmlFor="home-v2-gift-name">
                  Recipient name
                </label>
                <input
                  id="home-v2-gift-name"
                  type="text"
                  maxLength={28}
                  value={giftName}
                  onChange={(event) => setGiftName(event.target.value)}
                  placeholder="Recipient's name..."
                  className={styles.customiseInput}
                />
                <label className={styles.srOnly} htmlFor="home-v2-gift-note">
                  Short handwritten note
                </label>
                <input
                  id="home-v2-gift-note"
                  type="text"
                  maxLength={60}
                  value={giftNote}
                  onChange={(event) => setGiftNote(event.target.value)}
                  placeholder="Short handwritten note..."
                  className={styles.customiseInput}
                />
              </div>

              <div className={styles.customiseCta}>
                <Link href={customGiftHref} className={styles.btnPrimary}>
                  Start customising
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section
          id="why-amaira"
          className={`${styles.section} ${styles.reveal}`}
          data-reveal
          aria-labelledby="why-heading"
        >
          <div className={styles.centerTitle}>
            <RibbonHeading id="why-heading" viewBox="0 0 180 12" path="M3 7 Q 50 2, 90 7 T 177 6">
              Why Amaira
            </RibbonHeading>
          </div>

          <div className={styles.whyGrid}>
            {homeConfig.whyCards.map((card, index) => {
              const product = whyImages[index];
              return (
                <article className={styles.whyCard} key={card.title}>
                  <div className={styles.whyImage}>
                    <ProductImage
                      src={product?.images[0]?.url ?? null}
                      alt={product?.images[0]?.alt ?? card.title}
                      label={product?.name ?? card.title}
                      sizes="(max-width: 767px) 45vw, 240px"
                      radius={16}
                    />
                  </div>
                  <h3 className={styles.whyTitle}>{card.title}</h3>
                  <p className={styles.whyText}>{card.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className={`${styles.section} ${styles.reveal}`} data-reveal aria-labelledby="insta-heading">
          <div className={styles.centerTitle}>
            <RibbonHeading
              id="insta-heading"
              viewBox="0 0 240 12"
              path="M3 7 Q 65 2, 120 7 T 237 6"
            >
              Follow {homeConfig.instagramHandle} on Instagram
            </RibbonHeading>
          </div>

          <div className={styles.instaGrid}>
            {Array.from({ length: 6 }).map((_, index) => {
              const product = instagramProducts[index];
              return (
                <a
                  key={product?.id ?? index}
                  href={homeConfig.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.instaTile}
                  aria-label={`Open Amaira on Instagram${product ? `, ${product.name}` : ""}`}
                >
                  {product ? (
                    <ProductImage
                      src={product.images[0]?.url ?? null}
                      alt={product.images[0]?.alt ?? product.name}
                      label={product.name}
                      sizes="(max-width: 767px) 30vw, 180px"
                      radius={16}
                    />
                  ) : (
                    <span className={styles.instaFallback}>
                      <BrandFlowerMark size={28} />
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </section>

        <section className={`${styles.section} ${styles.reveal}`} data-reveal aria-labelledby="newsletter-heading">
          <div className={styles.newsletterCard}>
            <h2 id="newsletter-heading" className={styles.newsletterTitle}>
              Get first dibs on new handmade drops ♡
            </h2>
            <form className={styles.newsletterForm} onSubmit={(event) => event.preventDefault()}>
              <label htmlFor="home-v2-newsletter" className={styles.srOnly}>
                Email address
              </label>
              <input
                id="home-v2-newsletter"
                type="email"
                placeholder="you@example.com"
                className={styles.newsletterInput}
                disabled={!homeConfig.newsletterEnabled}
              />
              <button type="submit" className={styles.newsletterButton} disabled={!homeConfig.newsletterEnabled}>
                Join
              </button>
            </form>
            {!homeConfig.newsletterEnabled ? (
              <p className={styles.newsletterNote}>{homeConfig.newsletterDisabledMessage}</p>
            ) : null}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Link href="/" className={styles.footerBrand} aria-label="Amaira home">
            <span className={styles.brandName}>AMAIRA</span>
            <BrandFlowerMark size={17} />
          </Link>

          <nav className={styles.footerNav} aria-label="Footer navigation">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>

          <div className={styles.socialRow}>
            <a
              href={homeConfig.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className={styles.socialLink}
            >
              <HomeIcon name="instagram" size={17} />
            </a>
            <a
              href={homeConfig.pinterestUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Pinterest"
              className={styles.socialLink}
            >
              <HomeIcon name="pinterest" size={17} />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp"
              className={styles.socialLink}
            >
              <HomeIcon name="whatsapp" size={17} />
            </a>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <p>{homeConfig.footerTagline}</p>
          <p>© Amaira Handcraft Creation · Delhi, India</p>
        </div>
      </footer>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Amaira on WhatsApp"
        className={styles.whatsapp}
      >
        <HomeIcon name="whatsapp" size={20} />
        <span className={styles.whatsappLabel}>Chat</span>
      </a>

      {drawer ? (
        <div
          className={styles.overlay}
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDrawer(null);
          }}
        >
          <aside
            className={`${styles.drawer} ${drawer === "bag" ? styles.drawerBag : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={
              drawer === "menu" ? "Mobile navigation" : drawer === "bag" ? "Shopping bag" : "Wishlist"
            }
          >
            <div className={styles.drawerHead}>
              <span className={styles.drawerTitle}>
                {drawer === "menu" ? "Menu" : drawer === "bag" ? "Shopping Bag" : "Wishlist"}
              </span>
              <button type="button" className={styles.drawerClose} aria-label="Close" onClick={() => setDrawer(null)}>
                <HomeIcon name="close" size={20} />
              </button>
            </div>

            {drawer === "menu" ? (
              <>
                <nav className={styles.drawerBody} aria-label="Mobile navigation">
                  {MENU_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={styles.drawerLink}
                      onClick={() => setDrawer(null)}
                    >
                      <span>{link.label}</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  ))}
                </nav>
                <div className={styles.drawerFooter}>
                  <button type="button" className={styles.drawerLink} onClick={() => openDrawer("wishlist")}>
                    <span>♡ Wishlist</span>
                    <span>({wishlistItems.length})</span>
                  </button>
                  <button type="button" className={styles.drawerLink} onClick={() => openDrawer("bag")}>
                    <span>Bag</span>
                    <span>({itemCount})</span>
                  </button>
                </div>
              </>
            ) : null}

            {drawer === "bag" ? (
              <>
                <div className={styles.drawerBody}>
                  {cart?.items.length ? (
                    cart.items.map((item) => (
                      <div className={styles.drawerItem} key={item.id}>
                        <div className={styles.drawerItemImage}>
                          <ProductImage
                            src={item.imageUrl}
                            alt={item.productName}
                            label={item.productName}
                            sizes="48px"
                            radius={12}
                          />
                        </div>
                        <div className={styles.drawerItemInfo}>
                          <p className={styles.drawerItemName}>{item.productName}</p>
                          <p className={styles.drawerItemMeta}>
                            {formatPaise(item.unitPricePaise)} · {item.variantName}
                          </p>
                          <div className={styles.qtyRow}>
                            <button
                              type="button"
                              className={styles.qtyButton}
                              aria-label={`Decrease ${item.productName} quantity`}
                              onClick={() => void changeQuantity(item.id, item.quantity - 1)}
                            >
                              −
                            </button>
                            <span className={styles.qtyValue}>{item.quantity}</span>
                            <button
                              type="button"
                              className={styles.qtyButton}
                              aria-label={`Increase ${item.productName} quantity`}
                              onClick={() => void changeQuantity(item.id, item.quantity + 1)}
                            >
                              +
                            </button>
                            <button
                              type="button"
                              className={styles.removeButton}
                              onClick={() => void changeQuantity(item.id, 0)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={styles.emptyDrawer}>
                      <p className={styles.emptyScript}>Your bag is feeling a little lonely ♡</p>
                      <p className={styles.emptyText}>Tap “Add to Bag” on any handmade treasure to start.</p>
                    </div>
                  )}
                </div>
                <div className={styles.drawerFooter}>
                  <div className={styles.drawerTotal}>
                    <span>Total</span>
                    <span>{formatPaise(cart?.subtotalPaise ?? 0)}</span>
                  </div>
                  <Link href="/checkout" className={styles.checkoutButton} onClick={() => setDrawer(null)}>
                    Checkout
                  </Link>
                </div>
              </>
            ) : null}

            {drawer === "wishlist" ? (
              <div className={styles.drawerBody}>
                {wishlistItems.length ? (
                  wishlistItems.map((item) => (
                    <div className={styles.drawerItem} key={item.productId}>
                      <div className={styles.drawerItemImage}>
                        <ProductImage
                          src={item.imageUrl}
                          alt={item.name}
                          label={item.name}
                          sizes="48px"
                          radius={12}
                        />
                      </div>
                      <div className={styles.drawerItemInfo}>
                        <p className={styles.drawerItemName}>{item.name}</p>
                        <p className={styles.drawerItemMeta}>{formatPaise(item.pricePaise)}</p>
                      </div>
                      <button
                        type="button"
                        className={styles.wishlistAdd}
                        onClick={() => void handleWishlistAdd(item)}
                      >
                        + Bag
                      </button>
                    </div>
                  ))
                ) : (
                  <div className={styles.emptyDrawer}>
                    <p className={styles.emptyScript}>Your wishlist is empty ♡</p>
                    <p className={styles.emptyText}>Tap the heart on any treasure to save it here.</p>
                  </div>
                )}
              </div>
            ) : null}
          </aside>
        </div>
      ) : null}
    </div>
  );
}
