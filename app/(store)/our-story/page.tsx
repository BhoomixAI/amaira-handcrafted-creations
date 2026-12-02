import type { Metadata } from "next";
import Link from "next/link";
import { FeaturedArtistPortrait, TestimonialBow } from "@/components/home/story-illustrations";
import { ButtonLink, Card } from "@/components/ui";

export const metadata: Metadata = {
  title: "Our Story · Amaira Handcraft Creation",
  description:
    "Meet the Delhi studio and makers behind Amaira Handcraft Creation — forever flowers, charms, and thoughtful handmade gifts.",
};

export default function OurStoryPage() {
  return (
    <div className="container section stack" style={{ maxWidth: 960, gap: 28 }}>
      <header className="stack-sm">
        <span className="eyebrow">Our Story</span>
        <h1 className="page-title">Small things, shaped by hand in Delhi.</h1>
        <p className="muted" style={{ fontSize: 16, maxWidth: 680 }}>
          Amaira Handcraft Creation began as a quiet corner table filled with pastel chenille
          stems, beads, ribbons and handwritten notes. Every bouquet, evil-eye charm and gift box
          is still crafted in small batches with patience and care.
        </p>
      </header>

      <Card
        padded
        style={{
          background: "linear-gradient(155deg, #fff0f3 0%, #faf7f0 100%)",
          borderColor: "#eab7c7",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 20,
        }}
      >
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Forever blooms</h2>
          <p className="muted">
            Hand-twisted pipe-cleaner tulips, sunflowers and daisies wrapped in tissue and satin
            ribbon so gifts never wilt.
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Made to order</h2>
          <p className="muted">
            Choose your colours, initials and keepsakes through{" "}
            <Link href="/custom" style={{ fontWeight: 700 }}>
              Custom Gifts
            </Link>{" "}
            for birthdays, anniversaries and festivals.
          </p>
        </div>
        <div>
          <h2 style={{ fontSize: 20, marginBottom: 6 }}>Same-day in Delhi</h2>
          <p className="muted">
            Ready-to-ship pieces can be delivered same-day within Delhi via Porter, subject to
            availability.
          </p>
        </div>
      </Card>

      <section id="artists" className="stack" aria-labelledby="artists-heading">
        <div className="row" style={{ gap: 10 }}>
          <TestimonialBow />
          <h2 id="artists-heading" className="section-title">
            Meet Our Artists
          </h2>
        </div>

        <Card
          padded
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 999,
              overflow: "hidden",
              border: "3px solid #f8dce5",
              flex: "none",
            }}
          >
            <FeaturedArtistPortrait />
          </div>
          <div className="stack-sm" style={{ flex: "1 1 260px" }}>
            <h3 style={{ fontSize: 22 }}>Riya Sharma · Crochet &amp; Floral Artist</h3>
            <p className="muted">
              Riya shapes Amaira&apos;s signature crochet bouquets, pastel amigurumi keepsakes and
              ribbon-tied gift hampers from our Delhi studio.
            </p>
            <div className="row-wrap" style={{ marginTop: 4 }}>
              <ButtonLink href="/shop?category=flowers-and-bouquets" size="sm">
                Explore Flower Garden
              </ButtonLink>
              <ButtonLink href="/custom" size="sm" variant="secondary">
                Request a Custom Piece
              </ButtonLink>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
