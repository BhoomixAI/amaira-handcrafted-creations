import Link from "next/link";
import { ButtonLink, Card } from "@/components/ui";
import styles from "@/components/content/content.module.css";

export default function TermsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Terms of Service</h1>
      <Card className={styles.prose}>
        <p>
          <strong>Effective date:</strong> These terms become effective when you access
          the website.
        </p>
        <p>
          <strong>Welcome!</strong> These terms and conditions govern your use of our
          website. By accessing the website, you accept these terms and conditions.
        </p>
        <h3 className={styles.sectionTitle}>1. Intellectual Property</h3>
        <p>
          All content included on this website, such as text, graphics, logos, images,
          and software, is the property of Amaira Handcraft Creation or its licensors
          and is protected by applicable copyright and trademark laws.
        </p>
        <h3 className={styles.sectionTitle}>2. Use Restrictions</h3>
        <p>
          You are granted a limited license to access and use this website for
          personal, non-commercial purposes only. You may not modify, distribute,
          transmit, display, perform, reproduce, publish, license, create derivative
          works from, or in any way exploit any of the content or materials on this
          website without prior written consent from Amaira Handcraft Creation.
        </p>
        <h3 className={styles.sectionTitle}>3. Disclaimer</h3>
        <p>
          The materials on this website are provided on an &quot;as is&quot; basis. Amaira
          Handcraft Creation makes no warranties, expressed or implied, and hereby
          disclaims all other warranties, including without limitation, implied
          warranties of merchantability, fitness for a particular purpose, or
          non-infringement.
        </p>
        <h3 className={styles.sectionTitle}>4. Limitation of Liability</h3>
        <p>
          In no event shall Amaira Handcraft Creation or its directors, officers,
          employees, or affiliates be liable for any damages (including, without
          limitation, damages for loss of profit, loss of data, or other pecuniary
          loss) arising out of the use of or inability to use the materials on this
          website, even if Amaira Handcraft Creation has been advised of the possibility
          of such damages.
        </p>
        <h3 className={styles.sectionTitle}>5. Governing Law</h3>
        <p>
          These terms and conditions shall be governed by and construed in accordance
          with the laws of India, without regard to its conflict of law principles.
        </p>
        <p>
          Please also review our <Link href="/privacy">Privacy Policy</Link>, which
          governs our data collection and use practices.
        </p>
      </Card>
      <div className={styles.actions}>
        <ButtonLink href="/shop">Back to shop</ButtonLink>
      </div>
    </div>
  );
}
