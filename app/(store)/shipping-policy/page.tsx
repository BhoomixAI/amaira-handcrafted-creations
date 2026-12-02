import { ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";
import { getStoreSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

export default async function ShippingPolicyPage() {
  const settings = await getStoreSettings();
  const policy = settings.shippingPolicy?.trim();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Shipping Policy</h1>
      <Card className={styles.prose}>
        <p>
          <strong>Same-day delivery:</strong> Available within Delhi through Porter, subject to
          availability.
        </p>
        {policy ? (
          policy.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
        ) : (
          <p className={styles.note}>
            Detailed shipping policy coming soon. Please contact us before ordering if you need
            delivery details.
          </p>
        )}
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
