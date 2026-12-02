import Link from "next/link";

export default function ShippingPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">Shipping Policy</h1>
      <div className="prose max-w-xl">
        <p>
          <strong>Effective date:</strong> This shipping policy becomes effective when
          you access the website.
        </p>
        <p>
          <strong>Overview:</strong> Amaira Handcraft Creation offers same-day delivery
          within Delhi through Porter, subject to availability. Delivery fees and
          thresholds are set by the owner in the StoreSettings dashboard.
        </p>
        <h3>1. Delivery Areas</h3>
        <p>
          Delivery is available within Delhi NCR. Specific pincode restrictions may
          apply. Please contact us for delivery to areas outside Delhi.
        </p>
        <h3>2. Delivery Time</h3>
        <p>
          Orders placed before the cutoff time are eligible for same-day delivery.
          Cutoff times vary by product and are confirmed at checkout.
        </p>
        <h3>3. Delivery Fees</h3>
        <p>
          Delivery fees are determined by the owner based on the delivery method
          (Porter same-day or standard shipping). Free standard delivery may be
          available orders above a minimum value, as set by the owner.
        </p>
        <h3>4. Order Cancellation</h3>
        <p>
          Customers may cancel orders before shipment. Once an order has shipped,
          cancellation requests must be directed to customer service.
        </p>
        <div className="mt-8">
          <Link href="/refund-policy" className="btn-primary">
            Refund policy
          </Link>
          <Link href="/shop" className="btn-secondary">
            Back to shop
          </Link>
        </div>
      </div>
    </div>
  );
}