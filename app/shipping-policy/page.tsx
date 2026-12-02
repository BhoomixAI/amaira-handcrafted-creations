import { ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";

export default function ShippingPolicyPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Shipping Policy</h1>
      <Card className={styles.prose}>
        <p>
          <strong>Effective date:</strong> This shipping policy becomes effective when
          you access the website.
        </p>
        <p>
          <strong>Overview:</strong> Amaira Handcraft Creation offers same-day delivery
          within Delhi through Porter, subject to availability. Delivery fees and
          thresholds are set by the owner in the StoreSettings dashboard.
        </p>
        <h3 className={styles.sectionTitle}>1. Delivery Areas</h3>
        <p>
          Delivery is available within Delhi NCR. Specific pincode restrictions may
          apply. Please contact us for delivery to areas outside Delhi.
        </p>
        <h3 className={styles.sectionTitle}>2. Delivery Time</h3>
        <p>
          Orders placed before the cutoff time are eligible for same-day delivery.
          Cutoff times vary by product and are confirmed at checkout.
        </p>
        <h3 className={styles.sectionTitle}>3. Delivery Fees</h3>
        <p>
          Delivery fees are determined by the owner based on the delivery method
          (Porter same-day or standard shipping). Free standard delivery may be
          available orders above a minimum value, as set by the owner.
        </p>
        <h3 className={styles.sectionTitle}>4. Order Cancellation</h3>
        <p>
          Customers may cancel orders before shipment. Once an order has shipped,
          cancellation requests must be directed to customer service.
        </p>
        <div className={styles.actions}>
          <ButtonLink href="/refund-policy">Refund policy</ButtonLink>
          <ButtonLink href="/shop" variant="secondary">
            Back to shop
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
