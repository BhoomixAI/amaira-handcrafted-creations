import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
      <div className="prose max-w-xl">
        <p>
          <strong>Effective date:</strong> These terms become effective when you access
          the website.
        </p>
        <p>
          <strong>Welcome!</strong> These terms and conditions govern your use of our
          website. By accessing the website, you accept these terms and conditions.
        </p>
        <h3>1. Intellectual Property</h3>
        <p>
          All content included on this website, such as text, graphics, logos, images,
          and software, is the property of Amaira Handcraft Creation or its licensors
          and is protected by applicable copyright and trademark laws.
        </p>
        <h3>2. Use Restrictions</h3>
        <p>
          You are granted a limited license to access and use this website for
          personal, non-commercial purposes only. You may not modify, distribute,
          transmit, display, perform, reproduce, publish, license, create derivative
          works from, or in any way exploit any of the content or materials on this
          website without prior written consent from Amaira Handcraft Creation.
        </p>
        <h3>3. Disclaimer</h3>
        <p>
          The materials on this website are provided on an &quot;as is&quot; basis. Amaira
          Handcraft Creation makes no warranties, expressed or implied, and hereby
          disclaims all other warranties, including without limitation, implied
          warranties of merchantability, fitness for a particular purpose, or
          non-infringement.
        </p>
        <h3>4. Limitation of Liability</h3>
        <p>
          In no event shall Amaira Handcraft Creation or its directors, officers,
          employees, or affiliates be liable for any damages (including, without
          limitation, damages for loss of profit, loss of data, or other pecuniary
          loss) arising out of the use of or inability to use the materials on this
          website, even if Amaira Handcraft Creation has been advised of the possibility
          of such damages.
        </p>
        <h3>5. Governing Law</h3>
        <p>
          These terms and conditions shall be governed by and construed in accordance
          with the laws of India, without regard to its conflict of law principles.
        </p>
        <p>
          Please also review our <Link href="/privacy">Privacy Policy</Link>, which
          governs our data collection and use practices.
        </p>
      </div>
      <div className="mt-8">
        <Link href="/shop" className="btn-primary">
          Back to shop
        </Link>
      </div>
    </div>
  );
}