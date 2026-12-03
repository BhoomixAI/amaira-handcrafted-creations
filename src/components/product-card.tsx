"use client";

import Link from "next/link";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { Product } from "@/lib/types";
import { HeartIcon } from "./icons";
import { ProductImage } from "./product-image";
import { useToast } from "./providers/toast";
import { useWishlist } from "./providers/wishlist";
import { useState } from "react";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const { isSaved, toggle } = useWishlist();
  const { toast } = useToast();
  const [sparkle, setSparkle] = useState(false);
  const saved = isSaved(product.id);
  const maxStock = product.variants.reduce((max, variant) => Math.max(max, variant.stock), 0);
  const low = product.inStock && maxStock <= 3;
  const badge = !product.inStock
    ? "Out of stock"
    : product.isBestseller
      ? "Bestseller"
      : product.isFeatured
        ? "Featured"
        : null;
  const image = product.images[0];

  async function handleWishlist(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    try {
      const nowSaved = await toggle({
        id: product.id,
        name: product.name,
        slug: product.slug,
        pricePaise: product.price,
        imageUrl: image?.url ?? null,
      });
      if (nowSaved) {
        setSparkle(true);
        window.setTimeout(() => setSparkle(false), 380);
      }
      toast(nowSaved ? "Saved to wishlist" : "Removed from wishlist");
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  }

  return (
    <article
      className="card"
      style={{ display: "flex", flexDirection: "column", gap: 10, padding: 10, height: "100%" }}
    >
      <div
        style={{ position: "relative", aspectRatio: "1 / 1", borderRadius: 14, overflow: "hidden" }}
      >
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          style={{ display: "block", position: "absolute", inset: 0 }}
        >
          <ProductImage
            src={image?.url ?? null}
            alt={image?.alt ?? product.name}
            label={product.name}
            priority={priority}
            sizes="(max-width: 768px) 45vw, 240px"
          />
        </Link>
        {badge ? (
          <span className="badge badge-ink" style={{ position: "absolute", top: 10, left: 10 }}>
            {badge}
          </span>
        ) : null}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          aria-pressed={saved}
          className="icon-btn"
          style={{
            position: "absolute",
            top: 6,
            right: 6,
            width: 44,
            height: 44,
            color: saved ? "var(--rose)" : "var(--ink)",
            overflow: "visible",
          }}
        >
          <HeartIcon filled={saved} />
          {sparkle ? <span className="wish-sparkle" aria-hidden="true" /> : null}
        </button>
        {low ? (
          <span
            className="badge"
            style={{
              position: "absolute",
              bottom: 10,
              left: 10,
              background: "#fff",
              color: "var(--marigold-ink)",
            }}
          >
            Only {maxStock} left
          </span>
        ) : null}
      </div>

      <div
        style={{ display: "flex", flexDirection: "column", gap: 2, padding: "0 4px 4px", flex: 1 }}
      >
        <span
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "var(--muted)",
          }}
        >
          {product.category.name}
        </span>
        <Link
          href={`/product/${product.slug}`}
          style={{ fontWeight: 700, fontSize: 16, lineHeight: 1.3, color: "var(--ink)" }}
        >
          {product.name}
        </Link>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4px 8px",
            marginTop: "auto",
            paddingTop: 6,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: 17 }}>{formatPaise(product.price)}</span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: product.inStock
                ? low
                  ? "var(--marigold-ink)"
                  : "var(--green)"
                : "var(--red)",
            }}
          >
            {product.inStock ? (low ? "Low stock" : "In stock") : "Out of stock"}
          </span>
        </div>
        {product.isCustomisable ? (
          <span style={{ fontSize: 12, fontWeight: 600, color: "#9c1b4b" }}>Customisable</span>
        ) : null}
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="card" style={{ padding: 10 }}>
      <div className="skeleton" style={{ width: "100%", aspectRatio: "1 / 1", borderRadius: 14 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "12px 4px 4px" }}>
        <span className="skeleton" style={{ width: "55%", height: 10 }} />
        <span className="skeleton" style={{ width: "85%", height: 16 }} />
        <span className="skeleton" style={{ width: "40%", height: 16 }} />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}
