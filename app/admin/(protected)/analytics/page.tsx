import styles from "@/components/admin/admin.module.css";
import { Card } from "@/components/ui";
import { getAnalytics } from "@/server/services/admin/analytics";
import { getStoreSettings } from "@/server/services/settings";

export const revalidate = 60;

export default async function AnalyticsPage() {
  const settings = await getStoreSettings();

  const analytics = await getAnalytics();

  return (
    <div className={styles.page}>
      <h2 className={styles.pageTitle}>Admin Analytics</h2>

      <div className={`${styles.grid} ${styles.gridThree}`}>
        <Card className={styles.card}>
          <h3 className={styles.cardTitle}>Orders</h3>
          <p className={styles.text}>{analytics.orderCount || 0} total</p>
        </Card>
        <Card className={styles.card}>
          <h3 className={styles.cardTitle}>Customers</h3>
          <p className={styles.text}>{analytics.newCustomRequests || 0} new custom requests</p>
        </Card>
        <Card className={styles.card}>
          <h3 className={styles.cardTitle}>Revenue</h3>
          <p className={styles.text}>
            {analytics.paidRevenuePaise ? analytics.paidRevenuePaise / 100 : 0}
          </p>
        </Card>
      </div>

      <div className={styles.panel}>
        <p className={styles.text}>Featured coupon: {settings.featuredCouponCode || "None set"}</p>
      </div>
    </div>
  );
}
