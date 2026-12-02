"use client";

import Link from "next/link";
import type { HomeData, Review } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { ButtonLink, Card, ErrorState, Skeleton } from "@/components/ui";
import { GiftIcon, SparkleIcon, TruckIcon } from "@/components/icons";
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
      <p className={styles.reviewText}>{review.text}</p>
      <span className={styles.reviewName}>
        {review.name}
        {review.source ? ` · ${review.source}` : ""}
      </span>
    </Card>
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
  const categories = data.categories.filter((c) => c.productCount > 0).slice(0, 8);
  const collections = data.categories.filter((c) => c.productCount > 0).slice(0, 3);
  const reviews = data.reviews.slice(0, 3);
  const heroProducts = [data.featured[0] ?? data.newArrivals[0], data.featured[1] ?? data.bestsellers[0], data.featured[2] ?? data.newArrivals[1]];

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-label="Welcome">
        <div className={styles.heroInner}>
          <div>
            <p className={styles.kicker}>Handmade in Delhi · crafts, cute finds &amp; gifting</p>
            <h1 className={styles.title}>A little shop full of happiness.</h1>
            <p className={styles.lead}>
              Forever-blooming pipe-cleaner flowers, charms, evil-eye hangings and little gifts, made by
              hand and packed with love. Same-day delivery within Delhi through Porter.*
            </p>
            <div className={styles.actions}>
              <ButtonLink href="/shop">Shop the collection</ButtonLink>
              <ButtonLink href="/custom" variant="secondary">
                Request a custom gift
              </ButtonLink>
            </div>
            <p className={styles.note}>*Subject to availability.</p>
          </div>

          <div className={styles.collage} aria-hidden="true">
            {[
              { product: heroProducts[0], cls: styles.artMain, label: "Handmade bouquet", size: "(max-width: 960px) 60vw, 320px" },
              { product: heroProducts[1], cls: styles.artTop, label: "Evil-eye hanging", size: "(max-width: 960px) 45vw, 240px" },
              { product: heroProducts[2], cls: styles.artBottom, label: "Handmade charm", size: "(max-width: 960px) 45vw, 240px" },
            ].map((item, i) => (
              <div key={item.cls} className={`${styles.art} ${item.cls}`}>
                <ProductImage
                  src={item.product?.images[0]?.url ?? null}
                  alt={item.product?.name ?? item.label}
                  label={item.product?.name ?? item.label}
                  priority={i === 0}
                  radius={22}
                  sizes={item.size}
                />
              </div>
            ))}
            <div className={styles.badge}>
              Made
              <br />
              by hand
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-label="Why shop with us">
        <Card className={styles.perks}>
          <div className={styles.perk}>
            <SparkleIcon className={styles.perkIcon} />
            <span>
              <span className={styles.perkTitle}>Handmade in small batches</span>
              <span className={styles.perkText}>Every piece is shaped by hand</span>
            </span>
          </div>
          <div className={styles.perk}>
            <TruckIcon className={styles.perkIcon} />
            <span>
              <span className={styles.perkTitle}>Same-day in Delhi via Porter</span>
              <span className={styles.perkText}>Subject to availability</span>
            </span>
          </div>
          <div className={styles.perk}>
            <GiftIcon className={styles.perkIcon} />
            <span>
              <span className={styles.perkTitle}>Custom gifting on request</span>
              <span className={styles.perkText}>Your colours, names and ideas</span>
            </span>
          </div>
        </Card>
      </section>

      {categories.length > 0 ? (
        <section className={styles.section} aria-labelledby="home-categories">
          <div className={styles.sectionHead}>
            <h2 id="home-categories" className={styles.sectionTitle}>Shop by category</h2>
            <Link href="/shop" className={styles.seeAll}>View all</Link>
          </div>
          <div className={styles.categories}>
            {categories.map((category) => (
              <Link key={category.id} href={`/shop?category=${encodeURIComponent(category.slug)}`} className={styles.category}>
                <span className={styles.categoryMedia}>
                  <ProductImage src={category.imageUrl} alt={category.name} label={category.name} radius={999} sizes="78px" />
                </span>
                <span className={styles.categoryName}>{category.name}</span>
                <span className={styles.categoryCount}>{category.productCount} {category.productCount === 1 ? "piece" : "pieces"}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {collections.length > 0 ? (
        <section className={styles.section} aria-labelledby="home-collections">
          <div className={styles.sectionHead}>
            <h2 id="home-collections" className={styles.sectionTitle}>Featured collections</h2>
          </div>
          <div className={styles.collections}>
            {collections.map((category) => (
              <Link key={category.id} href={`/shop?category=${encodeURIComponent(category.slug)}`} className={styles.collection}>
                <span className={styles.collectionMedia}>
                  <ProductImage src={category.imageUrl} alt={category.name} label={category.name} radius={24} sizes="(max-width: 960px) 100vw, 380px" />
                </span>
                <span className={styles.collectionLabel}>
                  <span className={styles.collectionTitle}>{category.name}</span>
                  <span className={styles.collectionSub}>{category.description || "Handpicked little things to make someone smile."}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {bestsellers.length > 0 ? (
        <section className={styles.section} aria-labelledby="home-bestsellers">
          <div className={styles.sectionHead}>
            <h2 id="home-bestsellers" className={styles.sectionTitle}>Bestsellers</h2>
            <Link href="/shop?sort=popular" className={styles.seeAll}>See all products</Link>
          </div>
          <div className="grid">
            {bestsellers.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      ) : null}

      {data.featuredCoupon ? (
        <section className={styles.section} aria-label="Special offer">
          <div className={styles.offer}>
            <div>
              <span className={styles.offerKicker}>Special offer</span>
              <h2 className={styles.offerTitle}>{data.featuredCoupon.discountLabel} off with code {data.featuredCoupon.code}</h2>
              <p className={styles.offerText}>{data.featuredCoupon.description || "Apply it in your cart at checkout."}</p>
            </div>
            <ButtonLink href="/shop" variant="secondary">Shop now</ButtonLink>
          </div>
        </section>
      ) : null}

      {newArrivals.length > 0 ? (
        <section className={styles.section} aria-labelledby="home-new">
          <div className={styles.sectionHead}>
            <h2 id="home-new" className={styles.sectionTitle}>New arrivals</h2>
            <Link href="/shop?sort=latest" className={styles.seeAll}>See what&apos;s new</Link>
          </div>
          <div className="grid">
            {newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      ) : null}

      <section className={styles.section} aria-labelledby="home-story">
        <div className={styles.story}>
          <div className={styles.storyMedia}>
            <ProductImage
              src={data.featured[3]?.images[0]?.url ?? data.bestsellers[0]?.images[0]?.url ?? null}
              alt="A peek at Amaira handmade pieces"
              label="Amaira studio"
              radius={28}
              sizes="(max-width: 960px) 100vw, 560px"
            />
          </div>
          <div className={styles.storyCopy}>
            <p className={styles.kicker}>Our story</p>
            <h2 id="home-story" className={styles.sectionTitle}>Small things, made to make someone smile.</h2>
            <p className={styles.storyText}>
              Amaira Handcraft Creation is a Delhi-based little shop of crafts, cute finds and gifting.
              Flowers that never wilt, charms for every bag, and gifts wrapped like they matter.
            </p>
            <p className={styles.storyText}>
              [Owner to add: who makes the pieces, how the shop began, and what makes it special.]
            </p>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="home-custom">
        <div className={styles.custom}>
          <div>
            <h2 id="home-custom" className={styles.customTitle}>Have a gift idea in mind?</h2>
            <p className={styles.customText}>
              Pick the flowers, colours, names and wrapping. Share a reference picture and we&apos;ll make it
              for birthdays, anniversaries, festivals or just because.
            </p>
            <ButtonLink href="/custom">Start a custom request</ButtonLink>
          </div>
          <div className={styles.steps}>
            {["Tell us your idea and share a reference image", "We confirm the price and delivery date", "We make it by hand and deliver it"].map((step, i) => (
              <div key={step} className={styles.step}>
                <span className={styles.stepNum}>{i + 1}</span>
                <p className={styles.stepText}>{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {reviews.length > 0 ? (
        <section className={styles.section} aria-labelledby="home-reviews">
          <div className={styles.sectionHead}>
            <h2 id="home-reviews" className={styles.sectionTitle}>Love notes from customers</h2>
          </div>
          <div className={styles.reviews}>
            {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Loading shop">
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <Skeleton width="55%" height={14} />
            <div style={{ height: 16 }} />
            <Skeleton width="92%" height={64} />
            <div style={{ height: 16 }} />
            <Skeleton width="80%" height={18} />
            <div style={{ height: 24 }} />
            <Skeleton width="220px" height={48} radius={999} />
          </div>
          <Skeleton height={380} radius={28} />
        </div>
      </section>
      <section className={styles.section}>
        <Skeleton height={96} radius={20} />
      </section>
      <section className={styles.section}>
        <Skeleton width="260px" height={36} />
        <div style={{ height: 20 }} />
        <ProductGridSkeleton count={4} />
      </section>
    </div>
  );
}
