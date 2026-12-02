"use client";

import { useState } from "react";

import styles from "@/components/content/content.module.css";
import { Button, Card, TextField } from "@/components/ui";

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
    <main className={styles.page}>
      <h1 className={styles.title}>Start a custom gift request</h1>
      <Card className={styles.prose}>
        <form onSubmit={handleSubmit} className={styles.section}>
          <TextField
            label="Your name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            required
          />
          <TextField
            label="Phone number"
            name="phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98765 43210"
            required
          />
          <TextField
            label="Email (optional)"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
          <TextField
            label="Occasion"
            name="occasion"
            value={occasion}
            onChange={(event) => setOccasion(event.target.value)}
            placeholder="Birthday, Anniversary, Festival, etc."
          />
          <TextField
            label="Item type"
            name="itemType"
            value={itemType}
            onChange={(event) => setItemType(event.target.value)}
            placeholder="e.g. Bouquet, Keychain, Evil Eye hanging"
          />
          <TextField
            label="Needed by"
            name="neededBy"
            type="date"
            value={neededBy}
            onChange={(event) => setNeededBy(event.target.value)}
            min={new Date().toISOString().split("T")[0]}
          />
          <Button type="submit">Submit request</Button>
        </form>
      </Card>
    </main>
  );
}
