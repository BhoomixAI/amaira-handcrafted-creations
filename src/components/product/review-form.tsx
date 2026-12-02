"use client";

import { useEffect, useState } from "react";
import { Button, Card, TextAreaField, TextField } from "@/components/ui";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import styles from "./product.module.css";

export function ReviewForm({ productId }: { productId: string }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [eligible, setEligible] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`)
      .then((r) => r.json())
      .then((d) => {
        setEligible(Boolean(d.canReview));
        setHasReviewed(Boolean(d.hasReviewed));
      })
      .catch(() => undefined);
  }, [user, productId]);

  if (!user) return <p className={styles.note}>Sign in to write a review after delivery.</p>;
  if (hasReviewed) return <p className={styles.note}>Thanks! Your review is pending moderation.</p>;
  if (!eligible) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title: title || undefined, text }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body?.error?.message ?? "Could not submit review");
      setHasReviewed(true);
      toast("Review submitted for moderation");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not submit review", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={styles.review}>
      <form onSubmit={submit} className="stack" style={{ gap: 12 }}>
        <strong>Write a review</strong>
        <label className="field">
          <span className="field__label">Rating</span>
          <select
            className="field__input"
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((v) => (
              <option key={v} value={v}>
                {v} star{v > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <TextAreaField
          label="Your review"
          required
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" loading={busy}>
          Submit review
        </Button>
      </form>
    </Card>
  );
}
