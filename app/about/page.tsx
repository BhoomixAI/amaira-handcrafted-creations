import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-3xl font-bold mb-6">About Amaira Handcraft Creation</h1>
      <p className="text-lg mb-4">
        A little shop full of happiness based in Delhi. We craft cute finds, handmade
        pipe-cleaner flowers and bouquets, keychains and charms, home decor, evil-eye
        hangings, fashion accessories, festive items, gifting, stationery and more.
      </p>
      <div className="mt-8">
        <p className="font-medium">Our mission</p>
        <p>
          To spread happiness through handmade and sourced products, supporting local
          artisans, and creating memorable gifting experiences for our customers.
        </p>
      </div>
      <div className="mt-8">
        <Link href="/shop" className="btn-primary">
          Explore our collection
        </Link>
      </div>
    </div>
  );
}