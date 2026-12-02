import { SiteHeader } from "@/components/layout/header";
import { SiteFooter } from "@/components/layout/footer";
import { useState } from "react";

export default function CustomRequestPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [occasion, setOccasion] = useState("");
  const [itemType, setItemType] = useState("");
  const [neededBy, setNeededBy] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      name,
      phone,
      email: email.trim() || undefined,
      occasion: occasion.trim() || undefined,
      itemType: itemType.trim() || undefined,
      neededBy: neededBy ? new Date(neededBy) : undefined,
      description: description?.trim() || undefined,
      imageUrls,
    };

    const result = await fetch("/api/custom-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!result.ok) {
      const err = await result.json();
      throw new Error(err.error || "Failed to create custom request");
    }
  };

  return (
    <div>
      <SiteHeader />
      <main style={{ padding: "2rem" }}>
        <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
          <h3>Start a custom gift request</h3>

          <div>
            <label>Your name</label>
            <input
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
            />
          </div>

          <div>
            <label>Phone number</label>
            <input
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              required
            />
          </div>

          <div>
            <label>Email (optional)</label>
            <input
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label>Occasion</label>
            <input
              name="occasion"
              type="text"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              placeholder="Birthday, Anniversary, Festival, etc."
            />
          </div>

          <div>
            <label>Item type</label>
            <input
              name="itemType"
              type="text"
              value={itemType}
              onChange={(e) => setItemType(e.target.value)}
              placeholder="e.g. Bouquet, Keychain, Evil Eye hanging"
            />
          </div>

          <div>
            <label>Needed by</label>
            <input
              name="neededBy"
              type="date"
              value={neededBy}
              onChange={(e) => setNeededBy(e.target.value)}
              min={new Date().toISOString().split("T")[0]}
            />
          </div>

          <button type="submit">Submit request</button>
        </form>
      </main>
      <SiteFooter />
    </div>
  );
}