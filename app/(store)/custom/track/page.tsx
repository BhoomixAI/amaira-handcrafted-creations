"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import styles from "@/components/content/content.module.css";
import { Button, Card, TextField } from "@/components/ui";

type TrackedRequest = {
  requestNumber: string;
  status: string;
  statusLabel: string;
  name: string;
  phone: string;
  itemType: string | null;
  description: string;
  quotedPricePaise: number | null;
  images: Array<{ id: string; url: string }>;
};

export default function CustomTrackPage() {
  const [requestNumber, setRequestNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [request, setRequest] = useState<TrackedRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prefilled = params.get("requestNumber");
    if (prefilled) {
      queueMicrotask(() => setRequestNumber(prefilled));
    }
  }, []);

  async function handleTrack(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setRequest(null);

    try {
      const response = await fetch(
        `/api/custom-requests?requestNumber=${encodeURIComponent(
          requestNumber,
        )}&phone=${encodeURIComponent(phone)}`,
      );
      const body = await response.json();
      if (!response.ok) {
        throw new Error(body?.error?.message ?? "Request not found");
      }
      setRequest(body.request);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request not found");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Track your custom request</h1>
      <p className={styles.intro}>
        Enter your request number and the phone number used when you submitted it.
      </p>

      <Card className={styles.prose}>
        <form onSubmit={handleTrack} className={styles.section}>
          <TextField
            label="Request number"
            value={requestNumber}
            onChange={(event) => setRequestNumber(event.target.value.toUpperCase())}
            placeholder="CR-01"
            required
          />
          <TextField
            label="Phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98765 43210"
            required
          />
          <Button type="submit" loading={loading}>
            Track request
          </Button>
        </form>
      </Card>

      {message && <p className={styles.note}>{message}</p>}

      {request && (
        <Card className={styles.prose}>
          <h2 className={styles.sectionTitle}>{request.requestNumber}</h2>
          <p>Status: {request.statusLabel}</p>
          <p>Name: {request.name}</p>
          <p>Phone: {request.phone}</p>
          {request.itemType && <p>Item: {request.itemType}</p>}
          <p>{request.description}</p>
          {request.quotedPricePaise !== null && (
            <p>Quote: ₹{(request.quotedPricePaise / 100).toFixed(2)}</p>
          )}
          {request.images.length > 0 && (
            <div className={styles.grid}>
              {request.images.map((image) => (
                // eslint-disable-next-line @next/next/no-img-element -- user-uploaded remote URLs; unoptimized display is acceptable here
                <img
                  key={image.id}
                  src={image.url}
                  alt=""
                  className={styles.card}
                  style={{ objectFit: "cover", minHeight: 120 }}
                />
              ))}
            </div>
          )}
        </Card>
      )}

      <Link href="/custom" className={styles.socialLink}>
        Back to custom request
      </Link>
    </main>
  );
}
