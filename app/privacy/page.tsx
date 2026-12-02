import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
      <div className="prose max-w-xl">
        <p>
          <strong>Effective date:</strong> This privacy policy becomes effective when you
          access the website.
        </p>
        <p>
          <strong>Welcome!</strong> At Amaira Handcraft Creation, we value your
          privacy. This policy describes what personal information we collect, how we
          use it, and your rights regarding your data.
        </p>
        <h3>1. Information We Collect</h3>
        <ul>
          <li>Names and contact information provided through contact forms</li>
          <li>Email addresses for newsletter subscriptions</li>
          <li>Phone numbers for order notifications</li>
          <li>Shipping address for deliveries</li>
          <li>Payment information processed through secure gateways</li>
        </ul>
        <h3>2. How We Use Your Information</h3>
        <ul>
          <li>To process orders and deliveries</li>
          <li>To communicate with customers about their orders</li>
          <li>To send marketing materials (only with consent)</li>
          <li>To improve our products and services</li>
        </ul>
        <h3>3. Sharing Your Information</h3>
        <p>
          We may share your information with third-party service providers who
          perform functions on our behalf, such as payment processing, shipping,
          and customer service. We do not sell your personal information to
          third parties.
        </p>
        <h3>4. Data Security</h3>
        <p>
          We implement appropriate technical and organizational measures to protect
          your personal information against unauthorized access, alteration,
          disclosure, or destruction.
        </p>
        <h3>5. Your Rights</h3>
        <p>
          You have the right to access, correct, or delete your personal
          information. You may also withdraw consent for marketing communications
          at any time.
        </p>
        <h3>5. Links to Other Sites</h3>
        <p>
          This website may contain links to third-party sites that are not owned or
          controlled by Amaira Handcraft Creation. We are not responsible for the
          privacy practices of such sites.
        </p>
        <div className="mt-8">
          <Link href="/terms" className="btn-primary">
            Terms of Service
          </Link>
          <Link href="/shop" className="btn-secondary">
            Back to shop
          </Link>
        </div>
      </div>
    </div>
  );
}