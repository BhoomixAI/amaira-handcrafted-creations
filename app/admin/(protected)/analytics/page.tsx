import styles from "@/components/admin/admin.module.css";
import { Card } from "@/components/ui";
import { formatPaise } from "@/lib/format";
import { getAnalytics } from "@/server/services/admin/analytics";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const analytics = await getAnalytics();

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Analytics</h1>

      <div className={`${styles.grid} ${styles.gridThree}`}>
        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>Today</h2>
          <p className={styles.text}>{analytics.today.orders} orders</p>
          <p className={styles.mutedText}>{formatPaise(analytics.today.revenuePaise)} revenue</p>
        </Card>
        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>Last 7 days</h2>
          <p className={styles.text}>{analytics.last7d.orders} orders</p>
          <p className={styles.mutedText}>{formatPaise(analytics.last7d.revenuePaise)} revenue</p>
        </Card>
        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>Last 30 days</h2>
          <p className={styles.text}>{analytics.last30d.orders} orders</p>
          <p className={styles.mutedText}>{formatPaise(analytics.last30d.revenuePaise)} revenue</p>
        </Card>
      </div>

      <div className={`${styles.grid} ${styles.gridThree}`}>
        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>Pending orders</h2>
          <p className={styles.text}>{analytics.pendingOrders}</p>
        </Card>
        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>New custom requests</h2>
          <p className={styles.text}>{analytics.newCustomRequests}</p>
        </Card>
        <Card className={styles.card}>
          <h2 className={styles.cardTitle}>Low-stock variants</h2>
          <p className={styles.text}>{analytics.lowStock.length}</p>
        </Card>
      </div>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Top products</h2>
        {analytics.topProducts.length === 0 ? (
          <p className={styles.mutedText}>No paid product sales yet.</p>
        ) : (
          <div className={styles.rows}>
            {analytics.topProducts.map((product) => (
              <div key={product.productId ?? product.productName} className={styles.rowBetween}>
                <span className={styles.text}>{product.productName}</span>
                <span className={styles.mutedText}>
                  {product.unitsSold} sold · {formatPaise(product.revenuePaise)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Low-stock products</h2>
        {analytics.lowStock.length === 0 ? (
          <p className={styles.mutedText}>No low-stock active variants.</p>
        ) : (
          <div className={styles.rows}>
            {analytics.lowStock.map((variant) => (
              <div key={variant.variantId} className={styles.rowBetween}>
                <span className={styles.text}>
                  {variant.productName} · {variant.variantName}
                </span>
                <span className={styles.mutedText}>{variant.stock} left</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
