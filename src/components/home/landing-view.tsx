"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { StorefrontHeader } from "@/components/StorefrontHeader";
import { useApi } from "@/lib/use-api";
import type { Category } from "@/lib/types";
import { GIFT_ITEMS } from "./gift-box-canvas";
import styles from "./gift-box-landing.module.css";

const GiftBoxCanvas = dynamic(() => import("./gift-box-canvas").then((m) => m.GiftBoxCanvas), { ssr: false });

type CategoryResponse = { categories: Category[] } | Category[];

function normalizeCategories(data: CategoryResponse | null): Category[] {
  if (!data) return [];
  return Array.isArray(data) ? data : data.categories ?? [];
}

function matchCategory(categories: Category[], hints: string[]) {
  const lowerHints = hints.map((h) => h.toLowerCase());
  return categories.find((c) => {
    const hay = `${c.slug} ${c.name}`.toLowerCase();
    return lowerHints.some((h) => hay.includes(h));
  }) || null;
}

export function LandingView() {
  const router = useRouter();
  const { data } = useApi<CategoryResponse>("/api/categories");
  const categories = useMemo(() => normalizeCategories(data), [data]);
  const [ready, setReady] = useState(false);

  const active = useMemo(() => {
    const map = new Map<string, Category | null>();
    for (const item of GIFT_ITEMS) map.set(item.id, categories.length ? matchCategory(categories, item.categoryHint) : null);
    return map;
  }, [categories]);

  const activeIds = useMemo(() => {
    if (!categories.length) return GIFT_ITEMS.map((i) => i.id);
    return GIFT_ITEMS.filter((i) => active.get(i.id)).map((i) => i.id);
  }, [categories, active]);

  return (
    <main className={styles.page}>
      <div className={styles.headerWrap}><StorefrontHeader /></div>
      <div className={styles.staticBg} aria-hidden="true">
        <div className={styles.petalField}>
          {Array.from({ length: 14 }).map((_, i) => <span key={i} className={styles.petal} style={{ left: `${(i * 7.3) % 100}%`, animationDelay: `${i * 0.8}s`, animationDuration: `${9 + (i % 5) * 1.4}s` }} />)}
        </div>
      </div>

      <div className={styles.heroCopy}>
        <p className={styles.kicker}>Delhi handmade</p>
        <h1 className={styles.title}>Amaira <span aria-hidden="true">♡</span></h1>
        <p className={styles.subtitle}>Handcrafted with love in Delhi</p>
      </div>

      <div className={`${styles.canvasWrap} ${ready ? styles.canvasReady : ""}`}>
        <GiftBoxCanvas
          activeItemIds={activeIds}
          onReady={() => setReady(true)}
          onSelectItem={(id) => {
            const cat = active.get(id);
            router.push(cat ? `/shop?category=${encodeURIComponent(cat.slug)}` : "/shop");
          }}
        />
      </div>

      <div className={styles.ctaWrap}>
        <Link href="/shop" className={styles.shopNow}>Shop Now</Link>
        <p className={styles.hint}>Tap the box to replay · Tap a floating gift to explore</p>
      </div>
    </main>
  );
}
