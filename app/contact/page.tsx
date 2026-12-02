import Link from "next/link";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">Contact Us</h1>
      <p className="text-lg mb-8">
        Have a question or want to get in touch? We&apos;d love to hear from you.
      </p>
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <div>
          <h4>Address</h4>
          <p>Delhi, India</p>
        </div>
        <div>
          <h4>Phone</h4>
          <p>+91 98765 43210</p>
        </div>
        <div>
          <h4>Email</h4>
          <p>info@amairahandcraft.com</p>
        </div>
      </div>
      <div className="mt-8">
        <p className="font-medium">Say hello on social</p>
        <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
          <a
            href="https://www.instagram.com/amairahandcraft_creation/"
            target="_blank"
            rel="noreferrer"
            style={{ color: "#f3e6ec", textDecoration: "none" }}
          >
            @amairahandcraft_creation
          </a>
        </div>
      </div>
      <div className="mt-8">
        <Link href="/shop" className="btn-primary">
          Visit our shop
        </Link>
      </div>
    </div>
  );
}