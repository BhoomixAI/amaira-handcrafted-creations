"use client";

import Link from "next/link";
import type { HomeData, Review } from "@/lib/types";
import { formatPaise } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { Card, ErrorState, Skeleton } from "@/components/ui";
import { ProductCard, ProductGridSkeleton } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import styles from "./home.module.css";

function Stars({ rating }: { rating: number }) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className={styles.stars} role="img" aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(filled)}
      {"☆".repeat(5 - filled)}
    </span>
  );
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <Card className={styles.review}>
      <Stars rating={review.rating} />
      <p className={styles.reviewText}>&ldquo;{review.text}&rdquo;</p>
      <span className={styles.reviewName}>
        {review.name}
        {review.source ? ` · ${review.source}` : ""}
      </span>
    </Card>
  );
}

function IslandIllustration() {
  return (
    <svg className={styles.islandSvg} viewBox="0 0 320 275" fill="none" aria-hidden="true">
      <g opacity="0.85">
        <path d="M52 132 H92 C98 132 102 127 100 122 C98 117 92 116 88 119 C85 112 75 111 70 117 C65 114 57 117 56 123 C51 123 48 128 52 132 Z" fill="#FFFFFF" />
        <path d="M224 125 H266 C272 125 276 120 274 115 C272 110 266 109 262 112 C259 105 249 104 244 110 C239 107 231 110 230 116 C225 116 221 121 224 125 Z" fill="#FFFFFF" />
      </g>
      <polygon points="72,155 160,185 160,256 96,204" fill="#6D4C46" />
      <polygon points="248,155 160,185 160,256 224,204" fill="#523732" />
      <polygon points="108,175 160,192 160,256 122,222" fill="#7D5851" />
      <ellipse cx="160" cy="153" rx="90" ry="30" fill="#89B87A" />
      <ellipse cx="160" cy="150" rx="86" ry="26" fill="#9ECB8E" />
      <path d="M104 166 C94 176, 92 204, 93 232" stroke="#9AD5F5" strokeWidth="9" strokeLinecap="round" />
      <path d="M104 166 C94 176, 92 204, 93 232" stroke="#E3F5FF" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6" />
      <rect x="108" y="128" width="6" height="22" rx="2" fill="#7D5851" />
      <circle cx="101" cy="120" r="14" fill="#F5A9BC" />
      <circle cx="118" cy="121" r="13" fill="#F8BBD0" />
      <circle cx="110" cy="110" r="15" fill="#FAD0DC" />
      <rect x="206" y="128" width="6" height="22" rx="2" fill="#7D5851" />
      <circle cx="201" cy="121" r="13" fill="#F8BBD0" />
      <circle cx="218" cy="120" r="14" fill="#F5A9BC" />
      <circle cx="210" cy="110" r="15" fill="#FAD0DC" />
      <rect x="134" y="118" width="52" height="36" rx="3" fill="#FFF9F5" stroke="#E5C5B8" strokeWidth="1.2" />
      <polygon points="128,120 160,92 192,120" fill="#DF7A96" />
      <polygon points="133,120 160,96 187,120" fill="#EA8FA8" />
      <path d="M160 92 C148 82, 144 95, 160 94 C176 95, 172 82, 160 92 Z" fill="#C95B7A" />
      <circle cx="160" cy="93" r="3" fill="#A65E72" />
      <rect x="155" y="135" width="10" height="19" rx="2" fill="#F5C384" stroke="#C89355" strokeWidth="1" />
      <rect x="140" y="127" width="9" height="10" rx="1.5" fill="#FFE699" stroke="#D9A85B" strokeWidth="1" />
      <rect x="171" y="127" width="9" height="10" rx="1.5" fill="#FFE699" stroke="#D9A85B" strokeWidth="1" />
      <circle cx="126" cy="158" r="2.5" fill="#FF8FAB" />
      <circle cx="195" cy="157" r="2.5" fill="#FF8FAB" />
      <circle cx="182" cy="164" r="2" fill="#FFD166" />
    </svg>
  );
}

export function HomeView() {
  const { data, error, loading, refresh } = useApi<HomeData>("/api/home");

  if (loading) return <HomeSkeleton />;
  if (error || !data) {
    return (
      <div className="container section">
        <ErrorState message={error ?? "Could not load the shop."} onRetry={refresh} />
      </div>
    );
  }

  const bestsellers = (data.bestsellers.length ? data.bestsellers : data.featured).slice(0, 4);
  const newArrivals = data.newArrivals.slice(0, 4);
  const categories = data.categories.filter((c) => c.productCount > 0);
  const discoveries = [...data.newArrivals, ...data.featured]
    .filter((p, i, arr) => arr.findIndex((x) => x.id === p.id) === i)
    .slice(0, 3);
  const reviews = data.reviews.slice(0, 3);
  const spotlight = data.featured[0] ?? data.bestsellers[0] ?? data.newArrivals[0];

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.heroGrid} aria-label="Welcome">
          <div className={`${styles.bento} ${styles.brandCard}`}>
            <div className={styles.pill}>
              <span aria-hidden="true">✦</span>
              <span>Handcrafted Boutique</span>
            </div>
            <div className={styles.brandCopy}>
              <h1 className={styles.title}>
                Find something
                <br />
                made <em>just for you.</em>
              </h1>
              <p className={styles.tagline}>- Crafted with heart &amp; warmth -</p>
              <p className={styles.lead}>
                A little world filled with handmade treasures, thoughtful gifts and beautiful creations from Delhi.
              </p>
            </div>
            <div className={styles.brandActions}>
              <Link href="/shop" className={styles.primaryBtn}>
                <span>Explore the collection</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link href="/custom" className={styles.secondaryBtn}>
                <span>Request a custom gift</span>
              </Link>
              <div>
                <span className={styles.location}>Made with love in Delhi</span>
              </div>
            </div>
          </div>

          <div className={`${styles.bento} ${styles.worldCard}`}>
            <div className={styles.arch}>
              <div className={styles.archGlow} />
              <div className={styles.worldHead}>
                <p className={styles.worldKicker}>The Little World Of</p>
                <h2 className={styles.worldTitle}>
                  Amaira <span aria-hidden="true">✿</span>
                </h2>
              </div>
              <div className={styles.islandWrap}>
                <IslandIllustration />
                {spotlight?.images[0]?.url ? (
                  <div className={styles.islandPhoto}>
                    <ProductImage
                      src={spotlight.images[0].url}
                      alt={spotlight.name}
                      label={spotlight.name}
                      radius={15}
                      sizes="140px"
                      priority
                    />
                  </div>
                ) : null}
              </div>
              <div className={styles.zoneRow}>
                {categories.slice(0, 4).map((c) => (
                  <Link key={c.id} href={`/shop?category=${encodeURIComponent(c.slug)}`} className={styles.zonePill}>
                    {c.name}
                  </Link>
                ))}
                {categories.length === 0 ? <Link href="/shop" className={styles.zonePill}>Shop all</Link> : null}
              </div>
              {spotlight ? (
                <div className={styles.spotlight}>
                  <div className={styles.spotInfo}>
                    <div className={styles.spotIcon} aria-hidden="true">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8" /><path d="M2 7h20v5H2z" /><path d="M12 22V7" /><path d="M12 7c-1.5-3-5-3-5-.5S10 7 12 7zM12 7c1.5-3 5-3 5-.5S14 7 12 7z" /></svg>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <p className={styles.spotTitle}>{spotlight.name}</p>
                      <p className={styles.spotDesc}>{formatPaise(spotlight.price)} · {spotlight.category.name}</p>
                    </div>
                  </div>
                  <Link href={`/product/${spotlight.slug}`} className={styles.spotBtn}>View piece</Link>
                </div>
              ) : null}
            </div>
          </div>

          <div className={styles.sideCol}>
            {discoveries.length > 0 ? (
              <div className={`${styles.bento} ${styles.sideCard}`}>
                <div className={styles.sideHead}>
                  <div className={styles.sideHeadTitle}>
                    <span aria-hidden="true">✦</span>
                    <span>Today&apos;s Discoveries</span>
                  </div>
                  <span className={styles.countBadge}>{discoveries.length}</span>
                </div>
                <div className={styles.sideBody}>
                  <div className={styles.discoverList}>
                    {discoveries.map((p) => (
                      <Link key={p.id} href={`/product/${p.slug}`} className={styles.discoverItem}>
                        <span className={styles.discoverImg}>
                          <ProductImage src={p.images[0]?.url ?? null} alt={p.name} label={p.name} radius={14} sizes="56px" />
                        </span>
                        <span className={styles.discoverMeta}>
                          <p className={styles.discoverName}>{p.name}</p>
                          <p className={styles.discoverCat}>{p.category.name}</p>
                        </span>
                        <span className={styles.discoverPrice}>{formatPaise(p.price)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            <div className={`${styles.bento} ${styles.infoCard}`}>
              <div className={styles.infoIcon} aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M3 7h11v9H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg>
              </div>
              <div>
                <h3 className={styles.infoTitle}>Same-day in Delhi</h3>
                <p className={styles.infoText}>Porter delivery available across Delhi, subject to availability. Track your order anytime.</p>
                <Link href="/track" className={styles.infoLink}>Track an order →</Link>
              </div>
            </div>

            <div className={`${styles.bento} ${styles.infoCard}`}>
              <div className={styles.infoIcon} aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 0 0-7.1 7.1l1.7 1.7L12 20.5l7.1-7.1 1.7-1.7a5 5 0 0 0 0-7.1z" /></svg>
              </div>
              <div>
                <h3 className={styles.infoTitle}>Custom gifting</h3>
                <p className={styles.infoText}>Colours, names, wrapping and reference photos — made by hand for your occasion.</p>
                <Link href="/custom" className={styles.infoLink}>Start a request →</Link>
              </div>
            </div>
          </div>
        </section>

        {categories.length > 0 ? (
          <section aria-labelledby="home-categories">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="home-categories" className={styles.sectionTitle}>Shop by Category</h2>
                <p className={styles.sectionSub}>Browse handmade pieces by the kind of joy you&apos;re looking for.</p>
              </div>
              <Link href="/shop" className={styles.viewAll}>View all <span aria-hidden="true">→</span></Link>
            </div>
            <div className={styles.catGrid}>
              {categories.slice(0, 4).map((c) => (
                <Link key={c.id} href={`/shop?category=${encodeURIComponent(c.slug)}`} className={styles.catCard}>
                  <span className={styles.catMedia}>
                    <ProductImage src={c.imageUrl} alt={c.name} label={c.name} radius={26} sizes="(max-width: 720px) 100vw, 340px" />
                  </span>
                  <span className={styles.catOverlay} />
                  <span className={styles.catLabel}>
                    <p className={styles.catName}>{c.name}</p>
                    <p className={styles.catCount}>{c.productCount} {c.productCount === 1 ? "piece" : "pieces"}</p>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {bestsellers.length > 0 ? (
          <section aria-labelledby="home-bestsellers">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="home-bestsellers" className={styles.sectionTitle}>Curated Handmade Treasures</h2>
                <p className={styles.sectionSub}>Loved by customers, made in small batches.</p>
              </div>
              <Link href="/shop?sort=popular" className={styles.viewAll}>View all <span aria-hidden="true">→</span></Link>
            </div>
            <div className="grid">
              {bestsellers.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        ) : null}

        {data.featuredCoupon ? (
          <section aria-label="Special offer">
            <div className={styles.offer}>
              <div>
                <p className={styles.offerKicker}>Special offer</p>
                <h2 className={styles.offerTitle}>{data.featuredCoupon.discountLabel} off with {data.featuredCoupon.code}</h2>
                <p className={styles.offerText}>{data.featuredCoupon.description || "Apply it in your cart at checkout."}</p>
              </div>
              <Link href="/shop" className={styles.primaryBtn}>Shop now <span aria-hidden="true">→</span></Link>
            </div>
          </section>
        ) : null}

        {newArrivals.length > 0 ? (
          <section aria-labelledby="home-new">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="home-new" className={styles.sectionTitle}>New Arrivals</h2>
                <p className={styles.sectionSub}>Freshly made and ready to gift.</p>
              </div>
              <Link href="/shop?sort=latest" className={styles.viewAll}>See what&apos;s new <span aria-hidden="true">→</span></Link>
            </div>
            <div className="grid">
              {newArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="home-custom">
          <div className={styles.custom}>
            <div>
              <h2 id="home-custom" className={styles.customTitle}>Have a gift idea in mind?</h2>
              <p className={styles.customText}>
                Pick the flowers, colours, names and wrapping. Share a reference picture and we&apos;ll make it
                for birthdays, anniversaries, festivals or just because.
              </p>
              <Link href="/custom" className={styles.primaryBtn}>Start a custom request</Link>
            </div>
            <div className={styles.steps}>
              {["Tell us your idea and share a reference image", "We confirm the price and delivery date", "We make it by hand and deliver it"].map((step, i) => (
                <div key={step} className={styles.step}>
                  <div className={styles.stepNum}>{i + 1}</div>
                  <p className={styles.stepText}>{step}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {reviews.length > 0 ? (
          <section aria-labelledby="home-reviews">
            <div className={styles.sectionHead}>
              <div>
                <h2 id="home-reviews" className={styles.sectionTitle}>Love Notes from Customers</h2>
                <p className={styles.sectionSub}>Real words from people who gifted something handmade.</p>
              </div>
            </div>
            <div className={styles.reviews}>
              {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Loading shop">
      <div className={styles.shell}>
        <div className={styles.heroGrid}>
          <div className={`${styles.bento} ${styles.brandCard} ${styles.skeletonHero}`}><Skeleton width="70%" height={18} /><Skeleton width="90%" height={56} /><Skeleton width="80%" height={16} /><Skeleton width="100%" height={52} radius={999} /></div>
          <div className={`${styles.bento} ${styles.worldCard} ${styles.skeletonHero}`}><Skeleton width="100%" height="100%" radius={24} /></div>
          <div className={styles.sideCol}><Skeleton height={220} radius={28} /><Skeleton height={120} radius={28} /></div>
        </div>
        <section><Skeleton width="280px" height={40} /><div style={{ height: 20 }} /><ProductGridSkeleton count={4} /></section>
      </div>
    </div>
  );
}
