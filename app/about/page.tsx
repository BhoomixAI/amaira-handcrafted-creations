import { Badge, ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>About Amaira Handcraft Creation</h1>
      <p className={styles.intro}>
        A little shop full of happiness based in Delhi. We craft cute finds, handmade
        pipe-cleaner flowers and bouquets, keychains and charms, home decor, evil-eye
        hangings, fashion accessories, festive items, gifting, stationery and more.
      </p>
      <Card className={styles.card}>
        <p>
          <Badge tone="rose">Our mission</Badge>
        </p>
        <p>
          To spread happiness through handmade and sourced products, supporting local
          artisans, and creating memorable gifting experiences for our customers.
        </p>
      </Card>
      <div className={styles.actions}>
        <ButtonLink href="/shop">Explore our collection</ButtonLink>
      </div>
    </div>
  );
}
