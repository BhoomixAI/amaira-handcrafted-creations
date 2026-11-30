"use client";

import Link from "next/link";
import { useState } from "react";
import { errorMessage } from "@/lib/api";
import { formatPaise } from "@/lib/format";
import type { WishlistDisplayItem } from "@/components/providers/wishlist";
import { useWishlist } from "@/components/providers/wishlist";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import { Button, ButtonLink, Card, EmptyState, Skeleton } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import styles from "./wishlist.module.css";

export function WishlistView() {
  const { items, loading, toggle } = useWishlist();
  const { user } = useAuth();
  const { toast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function remove(item: WishlistDisplayItem) {
    setBusyId(item.productId);
    try {
      await toggle({
        id: item.productId,
        name: item.name,
        slug: item.slug,
        pricePaise: item.pricePaise,
        imageUrl: item.imageUrl,
      });
      toast("Removed from wishlist");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className={`container ${styles.page}`}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "6px 14px" }}>
        <h1 className="page-title">Wishlist</h1>
        {items.length ? (
          <span className="muted" style={{ fontSize: 14 }}>
            {items.length} {items.length === 1 ? "piece" : "pieces"} saved
          </span>
        ) : null}
      </div>

      {!user ? (
        <p className="muted" style={{ fontSize: 14 }}>
          Saved on this device.{" "}
          <Link href="/signin?next=/wishlist" style={{ fontWeight: 700 }}>
            Sign in
          </Link>{" "}
          to keep it everywhere.
        </p>
      ) : null}

      {loading && items.length === 0 ? (
        <div className={styles.grid} aria-busy="true">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} height={310} radius={20} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          description="Tap the heart on anything you love, and it will wait for you here."
          action={<ButtonLink href="/shop">Browse the shop</ButtonLink>}
        />
      ) : (
        <div className={styles.grid}>
          {items.map((item) => (
            <Card key={item.productId} className={styles.item}>
              {item.isActive ? (
                <Link
                  href={`/product/${item.slug}`}
                  className={styles.image}
                  aria-label={`View ${item.name}`}
                >
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.name}
                    label={item.name}
                    radius={14}
                    sizes="(max-width: 768px) 45vw, 220px"
                  />
                </Link>
              ) : (
                <span className={styles.image}>
                  <ProductImage
                    src={item.imageUrl}
                    alt={item.name}
                    label={item.name}
                    radius={14}
                    sizes="(max-width: 768px) 45vw, 220px"
                  />
                </span>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "0 4px" }}>
                {item.isActive ? (
                  <Link href={`/product/${item.slug}`} className={styles.name}>
                    {item.name}
                  </Link>
                ) : (
                  <>
                    <span className={styles.name}>{item.name}</span>
                    <span className={styles.unavailable}>No longer available</span>
                  </>
                )}
                <span className={styles.price}>{formatPaise(item.pricePaise)}</span>
              </div>

              <div className={styles.actions} style={{ padding: "0 4px 4px" }}>
                {item.isActive ? (
                  <ButtonLink href={`/product/${item.slug}`} size="sm">
                    View
                  </ButtonLink>
                ) : null}
                <Button
                  variant="quiet"
                  size="sm"
                  loading={busyId === item.productId}
                  onClick={() => remove(item)}
                >
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {items.length > 0 ? (
        <p className="muted" style={{ fontSize: 14 }}>
          Saved items stay here after you sign in too.{" "}
          <Link href="/shop" style={{ fontWeight: 700 }}>
            Keep looking
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
