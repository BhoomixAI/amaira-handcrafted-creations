import { ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";
import { getStoreSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

function PolicySection({ title, text }: { title: string; text?: string | null }) {
  const value = text?.trim();

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {value ? (
        value.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
      ) : (
        <p className={styles.note}>
          {title} details have not been added yet. Please contact us before ordering.
        </p>
      )}
    </section>
  );
}

export default async function RefundPolicyPage() {
  const settings = await getStoreSettings();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Returns, Refunds &amp; Cancellations</h1>
      <Card className={styles.prose}>
        <PolicySection title="Returns & refunds" text={settings.returnsPolicy} />
        <PolicySection title="Cancellations" text={settings.cancellationPolicy} />
        <div className={styles.actions}>
          <ButtonLink href="/shipping-policy">Shipping policy</ButtonLink>
          <ButtonLink href="/shop" variant="secondary">
            Back to shop
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
