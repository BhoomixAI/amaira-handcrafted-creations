"use client";

import Link from "next/link";
import styles from "@/components/cart/cart.module.css";

export default function CartError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className={styles.page}>
      <section className={styles.sky}>
        <div className={styles.content}>
          <div className={styles.hero}><h1>Your bag needs a little rest</h1><p>We couldn&apos;t open your keepsake bag just now.</p></div>
          <section className={styles.emptyCard}>
            <div className={styles.emptyParcel}>
              <span className={styles.waxSeal} aria-hidden="true">♡</span>
              <div className={styles.parcelIcon} aria-hidden="true">🛍️</div>
              <h2>Your saved treasures are safe</h2>
              <p>Give the page another try, or keep browsing the handmade collection.</p>
              <div className={styles.emptyActions}><button className={styles.browse} type="button" onClick={reset}>Try again ↻</button><Link className={styles.secondaryBrowse} href="/shop">Browse the shop →</Link></div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
