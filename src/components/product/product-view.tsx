"use client";

import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { ProductDetailResponse } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, ButtonLink, Card, ErrorState, Rating, Skeleton } from "@/components/ui";
import { HeartIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { ProductCard, ProductGridSkeleton } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist } from "@/components/providers/wishlist";
import { ReviewForm } from "./review-form";
import styles from "./product.module.css";

const COLOUR_SWATCHES: Record<string, string> = {
  pink: "#F49AB8",
  rose: "#E8799B",
  white: "#FFFFFF",
  lilac: "#C9B6E4",
  purple: "#B39DDB",
  yellow: "#F4D35E",
  blue: "#8ECAE6",
  pastel: "#F7C1D4",
  mint: "#B8E6C8",
  green: "#9AD1A0",
  peach: "#FFC9A8",
  orange: "#F4A261",
  red: "#E07A7A",
  black: "#2A1A33",
  brown: "#B08968",
};

function swatch(colour: string | null): string {
  if (!colour) return "linear-gradient(135deg, #f7c1d4, #f4b13e)";
  return COLOUR_SWATCHES[colour.toLowerCase()] ?? "#EADDE4";
}

export function ProductView({ slug }: { slug: string }) {
  const { data, error, loading, refresh } = useApi<ProductDetailResponse>(
    `/api/products/${encodeURIComponent(slug)}`,
  );
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const { toast } = useToast();

  const [variantChoice, setVariantChoice] = useState<string | null>(null);
  const [quantityChoice, setQuantityChoice] = useState(1);
  const [imageChoice, setImageChoice] = useState(0);
  const [adding, setAdding] = useState(false);

  if (loading) return <ProductSkeleton />;
  if (error || !data) {
    return (
      <div className="container section stack">
        <ErrorState message={error ?? "We couldn't find that product."} onRetry={refresh} />
        <ButtonLink href="/shop" variant="secondary">
          Back to shop
        </ButtonLink>
      </div>
    );
  }

  const { product, related, reviews } = data;
  const images = product.images;
  const image = images[imageChoice] ?? images[0] ?? null;
  const selected =
    product.variants.find((item) => item.id === variantChoice) ??
    product.variants.find((item) => item.inStock) ??
    product.variants[0];
  const maxQuantity = selected ? Math.max(1, selected.stock) : 1;
  const quantity = Math.min(quantityChoice, maxQuantity);
  const price = selected?.price ?? product.price;
  const inStock = Boolean(selected?.inStock);
  const lowStock = inStock && (selected?.stock ?? 0) <= 3;
  const saved = isSaved(product.id);
  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
    : 0;

  async function handleAdd() {
    if (!selected) return;
    setAdding(true);
    try {
      await addItem(selected.id, quantity);
      toast(`Added ${quantity} × ${product.name} to your cart`);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setAdding(false);
    }
  }

  async function handleWishlist() {
    try {
      const nowSaved = await toggle({
        id: product.id,
        name: product.name,
        slug: product.slug,
        pricePaise: product.price,
        imageUrl: images[0]?.url ?? null,
      });
      toast(nowSaved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  }

  return (
    <div className={`container ${styles.page}`}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link href="/shop">Shop</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/shop?category=${encodeURIComponent(product.category.slug)}`}>
          {product.category.name}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className={styles.hero}>
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            <ProductImage
              src={image?.url ?? null}
              alt={image?.alt ?? product.name}
              label={product.name}
              radius={28}
              priority
              sizes="(max-width: 760px) 90vw, 520px"
            />
          </div>
          {images.length > 1 ? (
            <div className={styles.thumbRow}>
              {images.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.thumb} ${index === imageChoice ? styles.thumbActive : ""}`}
                  aria-label={`Show image ${index + 1} of ${product.name}`}
                  aria-pressed={index === imageChoice}
                  onClick={() => setImageChoice(index)}
                >
                  <ProductImage
                    src={item.url}
                    alt={item.alt ?? product.name}
                    label={product.name}
                    radius={14}
                    sizes="120px"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className={styles.details}>
          <span className={styles.kicker}>{product.category.name}</span>
          <h1 className={styles.title}>{product.name}</h1>
          <div className={styles.priceRow}>
            <span className={styles.price}>{formatPaise(price)}</span>
            {product.compareAtPrice && product.compareAtPrice > price ? (
              <span className={styles.compare}>{formatPaise(product.compareAtPrice)}</span>
            ) : null}
            <span
              className={`${styles.stock} ${
                !inStock ? styles.stockOut : lowStock ? styles.stockLow : styles.stockOk
              }`}
            >
              {!inStock ? "Out of stock" : lowStock ? `Only ${selected?.stock} left` : "In stock"}
            </span>
          </div>
          <p className={styles.desc}>{product.description}</p>

          {product.variants.length > 1 ? (
            <div className={styles.variants}>
              <span className={styles.variantLabel}>
                Choose: {selected?.name ?? "—"}
                {selected?.size ? ` · ${selected.size}` : ""}
              </span>
              <div className={styles.variantRow} role="group" aria-label="Choose a variant">
                {product.variants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    className={`${styles.variant} ${
                      selected?.id === variant.id ? styles.variantActive : ""
                    }`}
                    aria-pressed={selected?.id === variant.id}
                    disabled={!variant.inStock}
                    onClick={() => {
                      setVariantChoice(variant.id);
                      setQuantityChoice(1);
                    }}
                  >
                    {variant.colour ? (
                      <span
                        className={styles.dot}
                        style={{ background: swatch(variant.colour) }}
                        aria-hidden="true"
                      />
                    ) : null}
                    {variant.name}
                    {!variant.inStock ? " (sold out)" : ""}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className={styles.buyRow}>
            <div className={styles.qty} role="group" aria-label="Quantity">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantityChoice(Math.max(1, quantity - 1))}
              >
                <MinusIcon />
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= maxQuantity}
                onClick={() => setQuantityChoice(Math.min(maxQuantity, quantity + 1))}
              >
                <PlusIcon />
              </button>
            </div>
            <Button
              className={styles.addButton}
              onClick={handleAdd}
              loading={adding}
              disabled={!inStock}
            >
              {inStock ? "Add to cart" : "Out of stock"}
            </Button>
            <Button variant="secondary" onClick={handleWishlist} aria-pressed={saved}>
              <HeartIcon size={20} filled={saved} />
              {saved ? "Saved" : "Wishlist"}
            </Button>
          </div>

          <Card className={styles.metaGrid}>
            <div>
              <div className={styles.metaLabel}>Customisation</div>
              <div className={styles.metaValue}>
                {product.isCustomisable ? "Yes — colours, names & notes" : "Not available"}
              </div>
            </div>
            <div>
              <div className={styles.metaLabel}>Preparation time</div>
              <div className={styles.metaValue}>{product.prepTime ?? "Confirmed after order"}</div>
            </div>
            <div>
              <div className={styles.metaLabel}>Delivery</div>
              <div className={styles.metaValue}>Same-day in Delhi via Porter*</div>
            </div>
          </Card>

          <p className={styles.note}>
            Want something different?{" "}
            <Link href="/custom" style={{ fontWeight: 700 }}>
              Send a custom request
            </Link>{" "}
            or add a note at checkout.
          </p>
        </div>
      </div>

      <section className="stack" aria-labelledby="product-reviews">
        <div className={styles.sectionHead}>
          <h2 className="section-title" id="product-reviews">
            Customer reviews
          </h2>
          {reviews.length ? (
            <span className={styles.ratingSummary}>
              <Rating value={averageRating} /> {averageRating.toFixed(1)} · {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"}
            </span>
          ) : null}
        </div>
        {reviews.length ? (
          <div className={styles.reviews}>
            {reviews.map((review) => (
              <Card key={review.id} className={styles.review}>
                <Rating value={review.rating} />
                <p className={styles.reviewText}>{review.text}</p>
                <span className={styles.reviewName}>
                  {review.name}
                  {review.source ? ` A� ${review.source}` : ""}
                </span>
              </Card>
            ))}
          </div>
        ) : (
          <Card className={styles.review}>
            <p className={styles.reviewText}>
              No published reviews yet. Real reviews from the owner will appear here once approved.
            </p>
          </Card>
        )}
        <ReviewForm productId={product.id} />
      </section>

      {related.length ? (
        <section className="stack" aria-labelledby="product-related">
          <h2 className="section-title" id="product-related">
            You may also like
          </h2>
          <div className="grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className={`container ${styles.page}`} aria-busy="true">
      <Skeleton width="260px" height={16} />
      <div className={styles.hero}>
        <div className={styles.gallery}>
          <Skeleton height={420} radius={28} />
          <Skeleton height={72} radius={16} />
        </div>
        <div className={styles.details}>
          <Skeleton width="120px" height={14} />
          <Skeleton width="80%" height={44} />
          <Skeleton width="40%" height={30} />
          <Skeleton width="100%" height={64} />
          <Skeleton width="70%" height={44} />
          <Skeleton height={92} radius={20} />
        </div>
      </div>
      <div style={{ marginTop: 24 }}>
        <ProductGridSkeleton count={4} />
      </div>
    </div>
  );
}
