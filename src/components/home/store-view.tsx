"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { HomeData, Product } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import {
  CartIcon,
  CloseIcon,
  HeartIcon,
  InstagramIcon,
  MenuIcon,
  SearchIcon,
  SparkleIcon,
  UserIcon,
} from "@/components/icons";
import { ProductImage } from "@/components/product-image";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist } from "@/components/providers/wishlist";
import {
  ISLAND_DESTINATIONS,
  buildCollectionCards,
  resolveDestinationCategorySlug,
  resolveDestinationHref,
  type IslandId,
} from "./destinations";
import {
  BrandFlowerMark,
  CollectionCardArt,
  FeaturedArtistPortrait,
  IslandMedallionArt,
  TestimonialBow,
} from "./story-illustrations";
import {
  BowBadgeArt,
  CharmOrbIcon,
  CharmThumbArt,
  CharmsBackdrop,
  CloudLayer,
  CornerAccents,
  CottageIslandArt,
  CrafterMascotArt,
  DeliveryScooterArt,
  DiscoveryChipArt,
  PetalField,
  ShelfFallbackArt,
  SunburstRays,
} from "./store-illustrations";
import styles from "./store-view.module.css";

const NAV_ITEMS = [
  { href: "/home", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/custom-gifts", label: "Custom Gifts" },
  { href: "/our-story", label: "Our Story" },
  { href: "/track", label: "Track Order" },
];

type Hotspot = {
  id: IslandId;
  label: string;
  chipLabel: string;
  style: React.CSSProperties;
};

const HOTSPOTS: Hotspot[] = [
  {
    id: "flower-garden",
    label: "Flower Garden",
    chipLabel: "Flower Garden ♡",
    style: { left: "0%", top: "6%" },
  },
  {
    id: "jewellery-studio",
    label: "Jewellery Studio",
    chipLabel: "Jewellery Studio ♡",
    style: { right: "0%", top: "6%" },
  },
  {
    id: "art-craft-studio",
    label: "Craft Studio",
    chipLabel: "Craft Studio ♡",
    style: { left: "-2%", top: "52%" },
  },
  {
    id: "gift-village",
    label: "Gift Village",
    chipLabel: "Gift Village ♡",
    style: { right: "-2%", top: "52%" },
  },
];

type DemoTreasure = {
  demo: true;
  id: string;
  name: string;
  pricePaise: number;
  category: string;
  art: IslandId | "gift";
};

const DEMO_TREASURES: DemoTreasure[] = [
  {
    demo: true,
    id: "demo-coaster",
    name: "[DEMO] Cherry Blossom Coaster",
    pricePaise: 44900,
    category: "Home Decor",
    art: "flower-garden",
  },
  {
    demo: true,
    id: "demo-pendant",
    name: "[DEMO] Pressed Flower Resin Pendant",
    pricePaise: 79900,
    category: "Jewellery",
    art: "jewellery-studio",
  },
  {
    demo: true,
    id: "demo-bunny",
    name: "[DEMO] Pastel Bunny Amigurumi",
    pricePaise: 89900,
    category: "Plush",
    art: "gift",
  },
  {
    demo: true,
    id: "demo-letter",
    name: "[DEMO] Wax-Sealed Love Letter Box",
    pricePaise: 59900,
    category: "Gifting",
    art: "gift",
  },
];

function firstInStockVariant(product: Product) {
  return product.variants.find((variant) => variant.inStock) ?? product.variants[0] ?? null;
}

export function StoreView() {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useApi<HomeData>("/api/home");
  const { user } = useAuth();
  const { cart, itemCount, addItem, setQuantity, removeItem } = useCart();
  const { ids, isSaved, toggle } = useWishlist();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<IslandId>("flower-garden");
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!bagOpen && !menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setBagOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [bagOpen, menuOpen]);

  const scrollToSection = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const submitSearch = useCallback(
    (event: React.FormEvent) => {
      event.preventDefault();
      const query = searchTerm.trim();
      router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
      setMenuOpen(false);
    },
    [router, searchTerm],
  );

  const quickAdd = useCallback(
    async (product: Product, key?: string) => {
      const variant = firstInStockVariant(product);
      if (!variant) {
        toast("This piece is out of stock", "error");
        return;
      }
      const busyKey = key ?? product.id;
      setBusyId(busyKey);
      try {
        await addItem(variant.id);
        toast("Added to your treasure bag ♡");
      } catch (error) {
        toast(errorMessage(error), "error");
      } finally {
        setBusyId(null);
      }
    },
    [addItem, toast],
  );

  const handleWishlist = useCallback(
    async (product: Product) => {
      try {
        const nowSaved = await toggle({
          id: product.id,
          name: product.name,
          slug: product.slug,
          pricePaise: product.price,
          imageUrl: product.images[0]?.url ?? null,
        });
        toast(nowSaved ? "Saved to wishlist" : "Removed from wishlist");
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    },
    [toast, toggle],
  );

  const handleIncrease = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        await setQuantity(itemId, quantity + 1);
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    },
    [setQuantity, toast],
  );

  const handleDecrease = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        if (quantity <= 1) {
          await removeItem(itemId);
          return;
        }
        await setQuantity(itemId, quantity - 1);
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    },
    [removeItem, setQuantity, toast],
  );

  const collectionCards = useMemo(() => buildCollectionCards(data), [data]);
  const topReview = data?.reviews[0] ?? null;
  const bagItems = useMemo(() => cart?.items ?? [], [cart]);

  const discoveries = useMemo(
    () => [
      {
        key: "new",
        chip: "new" as const,
        label: "New handmade arrivals",
        sub: "Fresh off the workbench",
        count: data?.newArrivals.length ?? null,
        href: "/shop?sort=latest",
      },
      {
        key: "trending",
        chip: "trending" as const,
        label: "Trending gifts",
        sub: "Loved by shoppers right now",
        count: data?.bestsellers.length ?? null,
        href: "/shop?sort=popular",
      },
      {
        key: "limited",
        chip: "limited" as const,
        label: "Limited edition creations",
        sub: "One-of-a-kind finds",
        count: data?.featured.length ?? null,
        href: "/shop?category=festive",
      },
    ],
    [data],
  );

  const treasures = useMemo<(Product | DemoTreasure)[]>(() => {
    if (data) {
      const seen = new Set<string>();
      const all: Product[] = [];
      for (const list of [data.featured, data.bestsellers, data.newArrivals]) {
        for (const product of list) {
          if (seen.has(product.id)) continue;
          seen.add(product.id);
          all.push(product);
        }
      }
      if (all.length > 0) return all.slice(0, 4);
    }
    return DEMO_TREASURES;
  }, [data]);

  const hotspotDest = useMemo(
    () => ISLAND_DESTINATIONS.find((dest) => dest.id === activeHotspot) ?? ISLAND_DESTINATIONS[0],
    [activeHotspot],
  );

  const hotspotProduct = useMemo(() => {
    if (!data) return null;
    const slug = resolveDestinationCategorySlug(hotspotDest, data.categories);
    const all = [...data.featured, ...data.bestsellers, ...data.newArrivals];
    return all.find((product) => product.category.slug === slug && product.inStock) ?? null;
  }, [data, hotspotDest]);

  const bagTileItems = useMemo(() => {
    if (bagItems.length > 0) {
      return bagItems.slice(0, 2).map((item) => ({ kind: "cart" as const, item }));
    }
    const fallback = data ? [...data.featured, ...data.bestsellers].slice(0, 2) : [];
    return fallback.map((product) => ({ kind: "product" as const, product }));
  }, [bagItems, data]);

  const activeChip = HOTSPOTS.find((spot) => spot.id === activeHotspot) ?? HOTSPOTS[0];

  return (
    <div className={styles.page}>
      {/* =======================================================
          STICKY GLASS PILL HEADER
         ======================================================= */}


      <div>
        {/* =======================================================
            HERO BENTO — left editorial · centre arch · right cards
           ======================================================= */}
        <section className={styles.hero} aria-label="Find something made just for you">
          <div className={styles.atmosphere} aria-hidden="true">
            <CloudLayer />
            <PetalField />
            <CornerAccents />
          </div>

          <div className={styles.heroGrid}>
            <div className={styles.heroSubGrid}>
              {/* LEFT: editorial card + mascot bubble */}
              <div className={styles.leftCol}>
                <div className={styles.editorialCard}>
                  <span className={styles.bowBadge}>
                    <BowBadgeArt />
                    <span>Handcrafted Boutique</span>
                  </span>

                  <h1 className={styles.editorialTitle}>
                    Find something made <em>just for you.</em>
                  </h1>

                  <span className={styles.editorialScript}>~ Crafted with heart &amp; warmth ~</span>

                  <p className={styles.editorialBody}>Handmade treasures, thoughtfully made in Delhi.</p>

                  <Link href="/shop" className={styles.ctaPrimary}>
                    <span>Shop Now</span>
                    <span aria-hidden="true">?</span>
                  </Link>

                  <button
                    type="button"
                    className={styles.ctaSecondary}
                    onClick={() => scrollToSection("collections-section")}
                  >
                    <span>Discover Handmade</span>
                    <span aria-hidden="true">♡</span>
                  </button>

                  <span className={styles.locationBadge}>
                    <span aria-hidden="true">📍</span>
                    <span>Made with love in Delhi ♡</span>
                  </span>
                </div>

                <div className={styles.mascotRow}>
                  <span className={styles.mascotArt}>
                    <CrafterMascotArt />
                  </span>
                  <span className={styles.mascotBubble}>
                    <span className={styles.mascotSpeech}>
                      “Let&apos;s explore our handmade world! ♡”
                    </span>
                    <span className={styles.mascotHint}>
                      Tap an island to explore. →
                    </span>
                  </span>
                </div>
              </div>

              {/* CENTRE: arched storybook diorama */}
              <div className={styles.centerCol}>
                <div className={styles.arch}>
                  <SunburstRays />

                  <div className={styles.archTitle}>
                    <span className={styles.archKicker}>THE LITTLE WORLD OF</span>
                    <span className={styles.archHeading}>
                      Amaira <span className={styles.archHeart}>♡</span>
                    </span>
                  </div>

                  <div className={styles.islandStage}>
                    <div className={styles.islandBob}>
                      <CottageIslandArt />
                    </div>

                    <div className={styles.hotspots} role="group" aria-label="Island hotspots">
                      {HOTSPOTS.map((spot) => (
                        <button
                          key={spot.id}
                          type="button"
                          className={`${styles.hotspot} ${activeHotspot === spot.id ? styles.hotspotActive : ""}`}
                          style={spot.style}
                          aria-pressed={activeHotspot === spot.id}
                          onClick={() => setActiveHotspot(spot.id)}
                        >
                          <span className={styles.hotspotIcon}>
                            <IslandMedallionArt id={spot.id} />
                          </span>
                          <span>{spot.chipLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className={styles.previewCard} aria-live="polite">
                    <span className={styles.previewIcon}>
                      <IslandMedallionArt id={hotspotDest.id} />
                    </span>
                    <span className={styles.previewBody}>
                      <span className={styles.previewTitleRow}>
                        <span className={styles.previewTitle}>{activeChip.label}</span>
                        <span className={styles.previewTag}>Featured</span>
                      </span>
                      <span className={styles.previewDesc}>{hotspotDest.subtitle}</span>
                    </span>

                    {hotspotProduct ? (
                      <button
                        type="button"
                        className={styles.previewAction}
                        disabled={busyId === `hotspot-${hotspotProduct.id}`}
                        onClick={() => void quickAdd(hotspotProduct, `hotspot-${hotspotProduct.id}`)}
                      >
                        <span>
                          {busyId === `hotspot-${hotspotProduct.id}` ? "Adding…" : "+ Add Gift"}
                        </span>
                      </button>
                    ) : (
                      <Link
                        href={resolveDestinationHref(hotspotDest, data?.categories)}
                        className={styles.previewLink}
                      >
                        <span>Browse →</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM ROW (cols 1–8): floating pastel craft ribbon & micro-badges strip */}
            <div className={styles.charmsStrip}>
              <CharmsBackdrop />

              {/* Dotted golden & rose thread weaving behind the badges and orbs */}
              <svg
                className={styles.charmsThread}
                viewBox="0 0 1000 240"
                preserveAspectRatio="none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M10 78 C 170 168 330 22 510 102 C 680 176 830 190 990 88"
                  fill="none"
                  stroke="#E8B86D"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray="0.5 13"
                  opacity="0.95"
                />
                <path
                  d="M10 112 C 180 200 340 54 520 134 C 690 208 840 222 990 120"
                  fill="none"
                  stroke="#E8A0B8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="11 15"
                  opacity="0.7"
                />
              </svg>

              <div className={styles.charmsContent}>
                <div className={styles.badgeRow}>
                  <span className={`${styles.trustBadge} ${styles.badgeStaggerA}`}>
                    🌸 100% Handcrafted in Small Batches
                  </span>
                  <span className={`${styles.trustBadge} ${styles.badgeStaggerB}`}>
                    🎀 Free Silk Ribbon Gift Wrap
                  </span>
                  <span className={`${styles.trustBadge} ${styles.badgeStaggerC}`}>
                    💌 Custom Handwritten Note Included
                  </span>
                </div>

                <div className={styles.orbRow}>
                  <span className={styles.charmOrb}>
                    <span className={styles.orbCircle}>
                      <CharmOrbIcon kind="crochet" />
                    </span>
                    <span className={styles.orbLabel}>Crochet Studio</span>
                  </span>
                  <span className={styles.charmOrb}>
                    <span className={styles.orbCircle}>
                      <CharmOrbIcon kind="resin" />
                    </span>
                    <span className={styles.orbLabel}>Botanical Resin</span>
                  </span>
                  <span className={styles.charmOrb}>
                    <span className={styles.orbCircle}>
                      <CharmOrbIcon kind="gift" />
                    </span>
                    <span className={styles.orbLabel}>Gift Village</span>
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT: discoveries · bag · delivery · artist */}
            <aside className={styles.rightCol} aria-label="Discoveries, bag, delivery and artist">
              {/* 1. TODAY'S DISCOVERIES */}
              <div className={styles.sideCard}>
                <div className={styles.sideHead}>
                  <span className={styles.sideTitle}>
                    <span>TODAY&apos;S DISCOVERIES</span>
                    <SparkleIcon size={13} />
                  </span>
                  <Link href="/shop" className={styles.sideArrow} aria-label="View all discoveries">
                    →
                  </Link>
                </div>

                <div className={styles.discoveryList}>
                  {discoveries.map((row) => (
                    <Link key={row.key} href={row.href} className={styles.discoveryRow}>
                      <span className={styles.discoveryChip}>
                        <DiscoveryChipArt kind={row.chip} />
                      </span>
                      <span className={styles.discoveryText}>
                        <span className={styles.discoveryLabel}>{row.label}</span>
                        <span className={styles.discoverySub}>{row.sub}</span>
                      </span>
                      {row.count !== null ? (
                        <span className={styles.discoveryCount}>{row.count}</span>
                      ) : null}
                    </Link>
                  ))}
                </div>
              </div>

              {/* 2. SHOPPING BAG */}
              <div className={styles.sideCard}>
                <div className={styles.bagRibbon}>
                  <span className={styles.bagRibbonTitle}>
                    <CartIcon size={14} />
                    <span>Shopping Bag</span>
                  </span>
                  <span className={styles.bagRibbonMeta}>
                    {cart && cart.subtotalPaise > 0 ? (
                      <span>{formatPaise(cart.subtotalPaise)}</span>
                    ) : null}
                    <span className={styles.bagCountPill}>{itemCount}</span>
                  </span>
                </div>

                <div className={styles.bagTiles}>
                  {bagTileItems.length > 0 ? (
                    bagTileItems.map((tile) =>
                      tile.kind === "cart" ? (
                        <div key={tile.item.id} className={styles.bagTile}>
                          <Link
                            href={`/product/${tile.item.productSlug}`}
                            className={styles.bagTileLink}
                            aria-label={tile.item.productName}
                          >
                            <ProductImage
                              src={tile.item.imageUrl}
                              alt={tile.item.productName}
                              label={tile.item.productName}
                              radius={16}
                              sizes="120px"
                            />
                          </Link>
                          <span className={styles.bagTileName}>{tile.item.productName}</span>
                          <button
                            type="button"
                            className={styles.bagTileAdd}
                            aria-label={`Add one more ${tile.item.productName}`}
                            onClick={() => void handleIncrease(tile.item.id, tile.item.quantity)}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <div key={tile.product.id} className={styles.bagTile}>
                          <Link
                            href={`/product/${tile.product.slug}`}
                            className={styles.bagTileLink}
                            aria-label={tile.product.name}
                          >
                            {tile.product.images[0]?.url ? (
                              <ProductImage
                                src={tile.product.images[0].url}
                                alt={tile.product.images[0].alt ?? tile.product.name}
                                label={tile.product.name}
                                radius={16}
                                sizes="120px"
                              />
                            ) : (
                              <ShelfFallbackArt id="gift" />
                            )}
                          </Link>
                          <span className={styles.bagTileName}>{tile.product.name}</span>
                          <button
                            type="button"
                            className={styles.bagTileAdd}
                            aria-label={`Add ${tile.product.name} to bag`}
                            disabled={busyId === `tile-${tile.product.id}`}
                            onClick={() => void quickAdd(tile.product, `tile-${tile.product.id}`)}
                          >
                            +
                          </button>
                        </div>
                      ),
                    )
                  ) : (
                    <>
                      <div className={styles.bagTile}>
                        <Link
                          href="/shop?category=flowers-and-bouquets"
                          className={styles.bagTileLink}
                          aria-label="Browse handmade bouquets"
                        >
                          <ShelfFallbackArt id="flower-garden" />
                        </Link>
                        <span className={styles.bagTileName}>Forever bouquets</span>
                      </div>
                      <div className={styles.bagTile}>
                        <Link
                          href="/shop?category=accessories"
                          className={styles.bagTileLink}
                          aria-label="Browse handmade accessories"
                        >
                          <ShelfFallbackArt id="jewellery-studio" />
                        </Link>
                        <span className={styles.bagTileName}>Charms &amp; clips</span>
                      </div>
                    </>
                  )}
                </div>

                <button type="button" className={styles.viewBagBtn} onClick={() => setBagOpen(true)}>
                  <span>View Bag</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              {/* 3. DELIVERY INFORMATION */}
              <div className={styles.sideCard}>
                <div className={styles.sideHead}>
                  <span className={styles.sideTitle}>
                    <span>DELIVERY INFORMATION</span>
                  </span>
                </div>
                <div className={styles.deliveryRow}>
                  <span className={styles.deliveryArt}>
                    <DeliveryScooterArt />
                  </span>
                  <span>
                    <span className={styles.deliveryTitle}>Handmade in Delhi</span>
                    <p className={styles.deliveryCopy}>
                      Same-day delivery within Delhi via Porter, subject to availability. ♡
                    </p>
                  </span>
                </div>
              </div>

              {/* 4. FEATURED ARTIST */}
              <div className={styles.sideCard}>
                <div className={styles.sideHead}>
                  <span className={styles.sideTitle}>
                    <span>FEATURED ARTIST</span>
                    <span aria-hidden="true" style={{ color: "var(--sb-rose)" }}>
                      ✦
                    </span>
                  </span>
                </div>
                <div className={styles.artistRow}>
                  <span className={styles.artistAvatar}>
                    <FeaturedArtistPortrait />
                  </span>
                  <div className={styles.artistInfo}>
                    <div className={styles.artistName}>Riya Sharma</div>
                    <div className={styles.artistRole}>Crochet Artist · 24 Creations</div>
                    <div className={styles.charmRow} aria-hidden="true">
                      <span className={styles.charmThumb}>
                        <CharmThumbArt id={0} />
                      </span>
                      <span className={styles.charmThumb}>
                        <CharmThumbArt id={1} />
                      </span>
                      <span className={styles.charmThumb}>
                        <CharmThumbArt id={2} />
                      </span>
                    </div>
                  </div>
                </div>
                <Link href="/our-story#artists" className={styles.artistLink}>
                  <span>Explore Creations</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          </div>
        </section>

        <nav className={styles.categoryStrip} aria-label="Browse categories">
          <Link href="/shop" className={styles.categoryChip}>All</Link>
          {(data?.categories ?? []).slice(0, 8).map((cat) => (
            <Link key={cat.id} href={`/shop?category=${encodeURIComponent(cat.slug)}`} className={styles.categoryChip}>
              {cat.name}
            </Link>
          ))}
        </nav>

        {/* =======================================================
            CURATED HANDMADE TREASURES SHELF
           ======================================================= */}
        <section
          id="treasures-shelf"
          className={styles.shelfSection}
          aria-labelledby="treasures-heading"
        >
          <div className={styles.shelfHead}>
            <div className={styles.shelfHeadText}>
              <span className={styles.shelfEyebrow}>Fresh from our artisans</span>
              <h2 id="treasures-heading" className={styles.shelfTitle}>
                Curated Handmade Treasures
              </h2>
            </div>
            <Link href="/shop" className={styles.shelfAll}>
              <span>View All Treasures</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className={styles.shelfGrid}>
            {treasures.map((item) =>
              "demo" in item ? (
                <article key={item.id} className={styles.productCard}>
                  <div className={styles.productMedia}>
                    <span className={styles.demoTag}>Demo</span>
                    <span className={styles.productMediaLink}>
                      <ShelfFallbackArt id={item.art} />
                    </span>
                  </div>
                  <div className={styles.productBody}>
                    <span className={styles.productTag}>{item.category}</span>
                    <span className={styles.productName}>{item.name}</span>
                    <div className={styles.productMeta}>
                      <span className={styles.productPrice}>{formatPaise(item.pricePaise)}</span>
                      <span className={styles.productStock}>Demo piece</span>
                    </div>
                    <Link href="/shop" className={styles.productAdd}>
                      <span>Browse Shop →</span>
                    </Link>
                  </div>
                </article>
              ) : (
                <article key={item.id} className={styles.productCard}>
                  <div className={styles.productMedia}>
                    <Link
                      href={`/product/${item.slug}`}
                      className={styles.productMediaLink}
                      aria-label={`View ${item.name}`}
                    >
                      <ProductImage
                        src={item.images[0]?.url ?? null}
                        alt={item.images[0]?.alt ?? item.name}
                        label={item.name}
                        radius={18}
                        sizes="(max-width: 760px) 45vw, 300px"
                      />
                    </Link>
                    <button
                      type="button"
                      className={styles.productWish}
                      aria-pressed={isSaved(item.id)}
                      aria-label={
                        isSaved(item.id)
                          ? `Remove ${item.name} from wishlist`
                          : `Save ${item.name} to wishlist`
                      }
                      onClick={() => void handleWishlist(item)}
                    >
                      <HeartIcon size={19} filled={isSaved(item.id)} />
                    </button>
                  </div>
                  <div className={styles.productBody}>
                    <span className={styles.productTag}>{item.category.name}</span>
                    <Link href={`/product/${item.slug}`} className={styles.productName}>
                      {item.name.replace(/^\[DEMO\]\s*/i, "")}
                    </Link>
                    <div className={styles.productMeta}>
                      <span className={styles.productPrice}>{formatPaise(item.price)}</span>
                      <span
                        className={`${styles.productStock} ${item.inStock ? "" : styles.productStockOut}`}
                      >
                        {item.inStock ? "In stock" : "Out of stock"}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.productAdd}
                      disabled={!item.inStock || busyId === `shelf-${item.id}`}
                      onClick={() => void quickAdd(item, `shelf-${item.id}`)}
                    >
                      <span>
                        {!item.inStock
                          ? "Out of stock"
                          : busyId === `shelf-${item.id}`
                            ? "Adding…"
                            : "+ Add to Bag"}
                      </span>
                    </button>
                  </div>
                </article>
              ),
            )}
          </div>
        </section>

        <section className={styles.mobileIslandSection} aria-label="Explore by world">
          <div className={styles.mobileIslandCard}>
            <div className={styles.mobileIslandHead}>
              <h2 className={styles.mobileIslandTitle}>Explore by world</h2>
              <p className={styles.mobileIslandSub}>Pick a collection to start shopping.</p>
            </div>
            <div className={styles.mobileIslandGrid}>
              {ISLAND_DESTINATIONS.slice(0, 4).map((dest) => (
                <Link
                  key={dest.id}
                  href={resolveDestinationHref(dest, data?.categories)}
                  className={styles.mobileIslandBtn}
                >
                  <span className={styles.mobileIslandIcon} aria-hidden="true">
                    <IslandMedallionArt id={dest.id} />
                  </span>
                  <span>{dest.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* =======================================================
            OUR HANDMADE COLLECTIONS + TESTIMONIAL
           ======================================================= */}
        <section
          id="collections-section"
          className={styles.collectionsSection}
          aria-labelledby="handmade-collections-heading"
        >
          <div className={styles.collectionsHead}>
            <span className={styles.flourish} aria-hidden="true" />
            <h2 id="handmade-collections-heading" className={styles.collectionsTitle}>
              Our Handmade Collections
            </h2>
            <span className={styles.flourish} aria-hidden="true" />
          </div>

          <div className={styles.collectionsGrid}>
            {collectionCards.map((card) => (
              <Link key={card.id} href={card.href} className={styles.collectionCard}>
                <span className={styles.collectionMedia}>
                  {card.imageUrl ? (
                    <ProductImage
                      src={card.imageUrl}
                      alt={card.alt}
                      label={card.title}
                      radius={24}
                      sizes="(max-width: 760px) 45vw, 220px"
                    />
                  ) : (
                    <CollectionCardArt id={card.id} />
                  )}
                </span>
                <span className={styles.collectionScrim} aria-hidden="true" />
                <span className={styles.collectionLabel}>
                  <span>{card.title}</span>
                  <span aria-hidden="true">→</span>
                </span>
              </Link>
            ))}

            <article className={styles.testimonialCard} aria-label="Customer love note">
              <span aria-hidden="true">
                <TestimonialBow />
              </span>
              <p className={styles.testimonialQuote}>
                “
                {topReview?.text ?? "Absolutely magical! The cutest handmade pieces ever ♡"}
                ”
              </p>
              <div
                className={styles.testimonialStars}
                aria-label={`${topReview?.rating ?? 5} out of 5 stars`}
              >
                {"★".repeat(Math.max(1, Math.min(5, Math.round(topReview?.rating ?? 5))))}
              </div>
              <span className={styles.testimonialAuthor}>
                - {topReview?.name ?? "A Happy Customer"}
              </span>
            </article>
          </div>
        </section>
      </div>

      {/* =======================================================
          DEEP PLUM FOOTER
         ======================================================= */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <span className={styles.footerBrandName}>
              <span>Amaira</span>
              <BrandFlowerMark size={22} />
            </span>
            <p className={styles.footerBlurb}>
              A little shop full of happiness. Handmade crafts, cute finds and gifting from Delhi.
            </p>
          </div>

          <nav aria-label="Shop">
            <div className={styles.footerColTitle}>Shop</div>
            <div className={styles.footerLinks}>
              <Link href="/shop" className={styles.footerLink}>
                All products
              </Link>
              <Link href="/shop?sort=latest" className={styles.footerLink}>
                New arrivals
              </Link>
              <Link href="/custom-gifts" className={styles.footerLink}>
                Custom gifts
              </Link>
              <Link href="/wishlist" className={styles.footerLink}>
                Wishlist
              </Link>
            </div>
          </nav>

          <nav aria-label="Help">
            <div className={styles.footerColTitle}>Help</div>
            <div className={styles.footerLinks}>
              <Link href="/track" className={styles.footerLink}>
                Track your order
              </Link>
              <Link href="/shipping" className={styles.footerLink}>
                Shipping &amp; delivery
              </Link>
              <Link href="/refund-policy" className={styles.footerLink}>
                Returns &amp; cancellations
              </Link>
              <Link href="/contact" className={styles.footerLink}>
                Contact us
              </Link>
            </div>
          </nav>

          <div>
            <div className={styles.footerColTitle}>Say hello</div>
            <div className={styles.footerHello}>
              <a
                href="https://www.instagram.com/amairahandcraft_creation/"
                target="_blank"
                rel="noreferrer"
                className={styles.footerInstagram}
              >
                <InstagramIcon />
                <span>@amairahandcraft_creation</span>
              </a>
              <span className={styles.footerNote}>
                Same-day delivery through Porter within Delhi, subject to availability.
              </span>
              <Link href="/contact" className={styles.footerLink}>
                Contact details →
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <span>© Amaira Handcraft Creation · Delhi, India</span>
          <span className={styles.footerLegal}>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </span>
        </div>
      </footer>

      {/* =======================================================
          SLIDE-OVER TREASURE BAG DRAWER
         ======================================================= */}
      {bagOpen ? (
        <>
          <div
            className={styles.overlay}
            role="presentation"
            onClick={() => setBagOpen(false)}
          />
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Your Treasure Bag"
          >
            <div className={styles.drawerHead}>
              <div>
                <div className={styles.drawerTitle}>Your Treasure Bag</div>
                <div className={styles.drawerSubtitle}>
                  {itemCount > 0
                    ? `${itemCount} handmade ${itemCount === 1 ? "piece" : "pieces"} ready to wrap`
                    : "Nothing wrapped yet"}
                </div>
              </div>
              <button
                type="button"
                className={styles.drawerClose}
                aria-label="Close treasure bag"
                onClick={() => setBagOpen(false)}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              {bagItems.length > 0 ? (
                <>
                  <div className={styles.drawerBanner}>
                    <span aria-hidden="true">🛵</span>
                    <span>
                      Same-day Delhi Porter delivery — Free Satin Wrap on every order ♡
                    </span>
                  </div>

                  <div className={styles.drawerItems}>
                    {bagItems.map((item) => (
                      <div key={item.id} className={styles.drawerItem}>
                        <Link
                          href={`/product/${item.productSlug}`}
                          className={styles.drawerItemMedia}
                          aria-label={item.productName}
                        >
                          <ProductImage
                            src={item.imageUrl}
                            alt={item.productName}
                            label={item.productName}
                            radius={14}
                            sizes="74px"
                          />
                        </Link>
                        <div className={styles.drawerItemInfo}>
                          <Link href={`/product/${item.productSlug}`} className={styles.drawerItemName}>
                            {item.productName}
                          </Link>
                          <span className={styles.drawerItemVariant}>{item.variantName}</span>
                          <div className={styles.drawerItemRow}>
                            <span className={styles.drawerItemPrice}>
                              {formatPaise(item.lineTotalPaise)}
                            </span>
                            <span className={styles.qtyStepper}>
                              <button
                                type="button"
                                className={styles.qtyBtn}
                                aria-label={
                                  item.quantity <= 1
                                    ? `Remove ${item.productName}`
                                    : `Decrease ${item.productName}`
                                }
                                onClick={() => void handleDecrease(item.id, item.quantity)}
                              >
                                −
                              </button>
                              <span className={styles.qtyNum} aria-live="polite">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                className={styles.qtyBtn}
                                aria-label={`Increase ${item.productName}`}
                                onClick={() => void handleIncrease(item.id, item.quantity)}
                              >
                                +
                              </button>
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className={styles.emptyState}>
                  <span aria-hidden="true" style={{ fontSize: 42 }}>
                    🎀
                  </span>
                  <div className={styles.emptyTitle}>Your bag is empty</div>
                  <p className={styles.emptyHint}>
                    Pick a handmade treasure from the shelf and it will appear right here.
                  </p>
                  <button
                    type="button"
                    className={styles.ctaSecondary}
                    style={{ width: "auto", padding: "12px 26px" }}
                    onClick={() => {
                      setBagOpen(false);
                      scrollToSection("treasures-shelf");
                    }}
                  >
                    <span>Browse treasures</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              )}
            </div>

            {bagItems.length > 0 ? (
              <div className={styles.drawerFoot}>
                <div className={styles.subtotalRow}>
                  <span>Subtotal</span>
                  <span className={styles.subtotalValue}>
                    {formatPaise(cart?.subtotalPaise ?? 0)}
                  </span>
                </div>
                <button
                  type="button"
                  className={styles.checkoutBtn}
                  onClick={() => {
                    setBagOpen(false);
                    router.push("/checkout");
                  }}
                >
                  <span>Proceed to Gift Checkout →</span>
                </button>
              </div>
            ) : null}
          </aside>
        </>
      ) : null}

      {/* =======================================================
          MOBILE MENU DRAWER
         ======================================================= */}
      {menuOpen ? (
        <>
          <div
            className={styles.overlay}
            role="presentation"
            onClick={() => setMenuOpen(false)}
          />
          <aside
            className={styles.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className={styles.drawerHead}>
              <div className={styles.drawerTitle}>Menu</div>
              <button
                type="button"
                className={styles.drawerClose}
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <div className={styles.drawerBody}>
              <form role="search" onSubmit={submitSearch} style={{ display: "flex", gap: 8 }}>
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search handmade treasures..."
                  aria-label="Search handmade treasures"
                />
                <button type="submit" className="btn btn-primary btn-sm" aria-label="Search">
                  <SearchIcon size={17} />
                </button>
              </form>

              <nav className={styles.menuList} aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`${styles.menuLink} ${pathname.startsWith(item.href) ? styles.menuLinkActive : ""}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
                <Link href="/" className={styles.menuLink} onClick={() => setMenuOpen(false)}>
                  <span>← 3D World</span>
                  <span aria-hidden="true">♡</span>
                </Link>
                <Link
                  href="/wishlist"
                  className={styles.menuLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>Wishlist</span>
                  <span aria-hidden="true">({ids.size})</span>
                </Link>
                <button
                  type="button"
                  className={styles.menuLink}
                  onClick={() => {
                    setMenuOpen(false);
                    setBagOpen(true);
                  }}
                >
                  <span>Shopping Bag</span>
                  <span aria-hidden="true">({itemCount})</span>
                </button>
                <Link
                  href={user ? "/account" : "/signin"}
                  className={styles.menuLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span>{user ? "My Account" : "Sign In"}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </nav>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
