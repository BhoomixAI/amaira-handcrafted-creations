import { Badge, ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";

export default function ContactPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Contact Us</h1>
      <p className={styles.intro}>
        Have a question or want to get in touch? We&apos;d love to hear from you.
      </p>
      <div className={`${styles.grid} ${styles.contactGrid}`}>
        <Card className={styles.card}>
          <h4>Address</h4>
          <p className={styles.note}>Delhi, India</p>
        </Card>
        <Card className={styles.card}>
          <h4>Phone</h4>
          <p className={styles.note}>+91 98765 43210</p>
        </Card>
        <Card className={styles.card}>
          <h4>Email</h4>
          <p className={styles.note}>info@amairahandcraft.com</p>
        </Card>
      </div>
      <section className={styles.section}>
        <p>
          <Badge tone="rose">Say hello on social</Badge>
        </p>
        <div className={styles.linkRow}>
          <a
            href="https://www.instagram.com/amairahandcraft_creation/"
            target="_blank"
            rel="noreferrer"
            className={styles.socialLink}
          >
            @amairahandcraft_creation
          </a>
        </div>
      </section>
      <div className={styles.actions}>
        <ButtonLink href="/shop">Visit our shop</ButtonLink>
      </div>
    </div>
  );
}
