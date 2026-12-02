import { Badge, ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";
import { getStoreSettings } from "@/server/services/settings";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const settings = await getStoreSettings();
  const founderStory = settings.founderStory?.trim();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>About Amaira Handcraft Creation</h1>
      <p className={styles.intro}>
        A little shop full of happiness based in Delhi. We craft cute finds, handmade pipe-cleaner
        flowers and bouquets, keychains and charms, home decor, evil-eye hangings, fashion
        accessories, festive items, gifting, stationery and more.
      </p>
      <Card className={styles.card}>
        <p>
          <Badge tone="rose">Our mission</Badge>
        </p>
        <p>
          To spread happiness through handmade and sourced products, supporting local artisans, and
          creating memorable gifting experiences for our customers.
        </p>
      </Card>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Our story</h2>
        <Card className={styles.prose}>
          {founderStory ? (
            founderStory.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
          ) : (
            <p className={styles.note}>
              Founder story coming soon. Please check back or message us on Instagram.
            </p>
          )}
        </Card>
      </section>
      <div className={styles.actions}>
        <ButtonLink href="/shop">Explore our collection</ButtonLink>
      </div>
    </div>
  );
}
