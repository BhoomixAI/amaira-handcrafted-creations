import { Badge, ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";
import { getStoreSettings } from "@/server/services/settings";

function placeholder(label: string): string {
  return `${label} not added yet. Please contact us on Instagram.`;
}

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const address = settings.addressText?.trim() || "Delhi, India";
  const phone = settings.shopPhone?.trim() || placeholder("Phone");
  const whatsapp = settings.whatsappNumber?.trim() || placeholder("WhatsApp");
  const email = settings.shopEmail?.trim() || placeholder("Email");
  const instagramUrl = settings.instagramUrl?.trim();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Contact Us</h1>
      <p className={styles.intro}>
        Have a question or want to get in touch? We&apos;d love to hear from you.
      </p>
      <div className={`${styles.grid} ${styles.contactGrid}`}>
        <Card className={styles.card}>
          <h4>Address</h4>
          <p className={styles.note}>{address}</p>
        </Card>
        <Card className={styles.card}>
          <h4>Phone</h4>
          <p className={styles.note}>{phone}</p>
        </Card>
        <Card className={styles.card}>
          <h4>WhatsApp</h4>
          <p className={styles.note}>{whatsapp}</p>
        </Card>
        <Card className={styles.card}>
          <h4>Email</h4>
          <p className={styles.note}>{email}</p>
        </Card>
      </div>
      <section className={styles.section}>
        <p>
          <Badge tone="rose">Say hello on social</Badge>
        </p>
        {instagramUrl ? (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            className={styles.socialLink}
          >
            @amairahandcraft_creation
          </a>
        ) : (
          <p className={styles.note}>{placeholder("Instagram")}</p>
        )}
      </section>
      <div className={styles.actions}>
        <ButtonLink href="/shop">Visit our shop</ButtonLink>
      </div>
    </div>
  );
}
