"use client";

import Link from "next/link";
import type { HomeData, Product, Review } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { useEffect, useState } from "react";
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

function SectionHead({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className={styles.sectionHead}>
      <h2 className="section-title">{title}</h2>
      <Link href={href} className={styles.seeAll}>
        {label}
      </Link>
    </div>
  );
}

function Hero({ data }: { data: HomeData }) {
  const visuals = [
    data.featured[0] ?? data.newArrivals[0],
    data.featured[1] ?? data.bestsellers[0],
    data.featured[2] ?? data.newArrivals[1],
  ];
  const art = [
    { className: styles.artA, label: "Handmade bouquet" },
    { className: styles.artB, label: "Evil-eye hanging" },
    { className: styles.artC, label: "Handmade charm" },
  ];

  return (
    <section className={styles.hero} aria-label="Welcome">
      <div className={styles.heroCopy}>
        <p className={styles.kicker}>Handmade in Delhi · crafts, cute finds &amp; gifting</p>
        <h1 className={styles.heroTitle}>A little shop full of happiness.</h1>
        <p className={styles.heroText}>
          Forever-blooming pipe-cleaner flowers, charms, evil-eye hangings and little gifts, made by
          hand and packed with love. Same-day delivery within Delhi through Porter.*
        </p>
        <div className={styles.actions}>
          <ButtonLink href="/shop">Shop the collection</ButtonLink>
          <ButtonLink href="/custom" variant="secondary">
            Request a custom gift
          </ButtonLink>
        </div>
        <p className={styles.heroNote}>*Subject to availability.</p>
      </div>

      <div className={styles.collage} aria-hidden="true">
        {art.map((item, index) => (
          <div key={item.className} className={`${styles.art} ${item.className}`}>
            <ProductImage
              src={visuals[index]?.images[0]?.url ?? null}
              alt={visuals[index]?.name ?? item.label}
              label={visuals[index]?.name ?? item.label}
              radius={22}
              priority={index === 0}
              sizes="(max-width: 760px) 60vw, 300px"
            />
          </div>
        ))}
        <div className={styles.made}>
          Made
          <br />
          by hand
        </div>
      </div>
    </section>
  );
}

function ProductRow({ products }: { products: Product[] }) {
  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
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

function PlaceholderReview() {
  return (
    <Card className={styles.review}>
      <Stars rating={5} />
      <p className={styles.reviewText}>[Real customer review from Instagram goes here]</p>
      <span className={styles.reviewName}>[Customer name] · [Product]</span>
    </Card>
  );
}

export function HomeView() {
  const { data, error, loading, refresh } = useApi<HomeData>("/api/home");
  const [featuredCoupon, setFeaturedCoupon] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((settings) => {
        if (settings.featuredCouponCode) {
          setFeaturedCoupon(settings.featuredCouponCode);
        }
      })
      .catch(() => setFeaturedCoupon(null));
  }, []);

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
  const collections = data.categories.slice(0, 3);
  const reviews = data.reviews.slice(0, 3);

  return (
    <div className="container">
      <Hero data={data} />

      <section aria-label="Why shop with us" style={{ paddingBottom: 36 }}>
        <Card className={styles.perks}>
          <div className={styles.perk}>
            <SparkleIcon className={styles.perkIcon} />
            <span>
              <strong>Handmade in small batches</strong>
              <br />
              <span className="muted" style={{ fontSize: 14 }}>
                Every piece is shaped by hand
              </span>
            </span>
          </div>
          <div className={styles.perk}>
            <TruckIcon className={styles.perkIcon} />
            <span>
              <strong>Same-day in Delhi via Porter</strong>
              <br />
              <span className="muted" style={{ fontSize: 14 }}>
                Subject to availability
              </span>
            </span>
          </div>
          <div className={styles.perk}>
            <GiftIcon className={styles.perkIcon} />
            <span>
              <strong>Custom gifting on request</strong>
              <br />
              <span className="muted" style={{ fontSize: 14 }}>
                Your colours, names and ideas
              </span>
            </span>
          </div>
        </Card>
      </section>

      {data.categories.length ? (
        <section style={{ paddingBottom: 44 }} aria-labelledby="home-categories">
          <div className={styles.sectionHead} style={{ marginBottom: 18 }}>
            <h2 id="home-categories" className="section-title">
              Shop by category
            </h2>
            <Link href="/shop" className={styles.seeAll}>
              View all
            </Link>
          </div>
          <div className={styles.categoryGrid}>
            {data.categories.slice(0, 8).map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className={styles.catTile}
              >
                <span className={styles.catImage}>
                  <ProductImage
                    src={category.imageUrl}
                    alt={category.name}
                    label={category.name}
                    radius={999}
                    sizes="76px"
                  />
                </span>
                <span className={styles.catName}>{category.name}</span>
                <span className={styles.catCount}>
                  {category.productCount} {category.productCount === 1 ? "piece" : "pieces"}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {collections.length ? (
        <section style={{ paddingBottom: 48 }} aria-labelledby="home-collections">
          <h2 id="home-collections" className="section-title" style={{ marginBottom: 18 }}>
            Featured collections
          </h2>
          <div className={styles.collections}>
            {collections.map((category) => (
              <Link
                key={category.id}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className={styles.collection}
              >
                <span className={styles.collectionMedia}>
                  <ProductImage
                    src={category.imageUrl}
                    alt={category.name}
                    label={category.name}
                    radius={24}
                    sizes="(max-width: 760px) 90vw, 380px"
                  />
                </span>
                <span className={styles.collectionLabel}>
                  <span className={styles.collectionTitle}>{category.name}</span>
                  <span className={styles.collectionSub}>
                    {category.description ?? "Handpicked little things to make someone smile."}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {bestsellers.length ? (
        <section style={{ paddingBottom: 48 }} aria-labelledby="home-bestsellers">
          <div style={{ marginBottom: 18 }}>
            <SectionHead title="Bestsellers" href="/shop?sort=popular" label="See all products" />
          </div>
          <ProductRow products={bestsellers} />
        </section>
      ) : null}

      {featuredCoupon ? (
        <section style={{ paddingBottom: 48 }} aria-label="Special offer">
          <div className={styles.offer}>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className={styles.offerKicker}>Special offer</span>
              <span className={styles.offerTitle}>10% off with code {featuredCoupon}</span>
              <span className={styles.offerText}>
                Apply it in your cart.
              </span>
            </div>
            <ButtonLink href="/shop" variant="secondary">
              Shop now
            </ButtonLink>
          </div>
        </section>
      ) : null}

      {newArrivals.length ? (
        <section style={{ paddingBottom: 48 }} aria-labelledby="home-new">
          <div style={{ marginBottom: 18 }}>
            <SectionHead title="New arrivals" href="/shop?sort=latest" label="See what's new" />
          </div>
          <ProductRow products={newArrivals} />
        </section>
      ) : null}

      <section className={styles.story} style={{ paddingBottom: 48 }} aria-labelledby="home-story">
        <div className={styles.storyImage}>
          <ProductImage
            src={data.featured[3]?.images[0]?.url ?? null}
            alt="A peek at the handmade pieces"
            label="Amaira studio"
            radius={28}
            sizes="(max-width: 760px) 90vw, 480px"
          />
        </div>
        <div className={styles.storyCopy}>
          <p className={styles.kicker}>Our story</p>
          <h2 className="section-title" id="home-story">
            Small things, made to make someone smile.
          </h2>
          <p className="muted" style={{ fontSize: 16 }}>
            Amaira Handcraft Creation is a Delhi-based little shop of crafts, cute finds and
            gifting. Flowers that never wilt, charms for every bag, and gifts wrapped like they
            matter.
          </p>
          <p className="muted" style={{ fontSize: 16 }}>
            [Owner to add: who makes the pieces, how the shop began, and what makes it special.]
          </p>
        </div>
      </section>

      <section style={{ paddingBottom: 48 }} aria-labelledby="home-custom">
        <div className={styles.customPanel}>
          <div className={styles.customCopy}>
            <h2 className="section-title" id="home-custom" style={{ color: "#fff" }}>
              Have a gift idea in mind?
            </h2>
            <p className={styles.customText}>
              Pick the flowers, colours, names and wrapping. Share a reference picture and
              we&apos;ll make it for birthdays, anniversaries, festivals or just because.
            </p>
            <div>
              <ButtonLink href="/custom">Start a custom request</ButtonLink>
            </div>
          </div>
          <div className={styles.customSteps}>
            {[
              "Tell us your idea and share a reference image",
              "We confirm the price and delivery date",
              "We make it by hand and deliver it",
            ].map((step, index) => (
              <div key={step} className={styles.customStep}>
                <span className={styles.customStepNum}>{index + 1}</span>
                <p className={styles.customStepText}>{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 56 }} aria-labelledby="home-reviews">
        <h2 id="home-reviews" className="section-title" style={{ marginBottom: 18 }}>
          Love notes from customers
        </h2>
        <div className={styles.reviews}>
          {reviews.length
            ? reviews.map((review) => <ReviewCard key={review.id} review={review} />)
            : [0, 1, 2].map((index) => <PlaceholderReview key={index} />)}
        </div>
      </section>
    </div>
  );
}

function HomeSkeleton() {
  return (
    <div className="container" aria-busy="true" aria-label="Loading shop">
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <Skeleton width="60%" height={14} />
          <Skeleton width="90%" height={64} />
          <Skeleton width="80%" height={16} />
          <Skeleton width="45%" height={44} />
        </div>
        <div className={styles.collage}>
          <Skeleton height={420} radius={24} />
        </div>
      </section>
      <div style={{ paddingBottom: 44 }}>
        <Skeleton height={92} radius={20} />
      </div>
      <div style={{ marginBottom: 18 }}>
        <Skeleton width="220px" height={30} />
      </div>
      <ProductGridSkeleton count={4} />
    </div>
  );
}
