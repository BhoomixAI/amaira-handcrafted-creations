"use client";

import { useEffect, useState } from "react";

import { adminFetch } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Badge, Button, Card } from "@/components/ui";

type Review = {
  id: string;
  name: string;
  text: string;
  rating: number;
  source: string | null;
  isPublished: boolean;
  createdAt: string;
  product: { id: string; name: string; slug: string } | null;
};

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const result = await adminFetch<{ reviews: Review[] }>("/api/admin/reviews");
      setReviews(result.reviews);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load reviews");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  async function togglePublished(review: Review) {
    try {
      await adminFetch(`/api/admin/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !review.isPublished }),
      });
      setMessage(review.isPublished ? "Review unpublished." : "Review published.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update review");
    }
  }

  async function handleDelete(review: Review) {
    if (!window.confirm(`Delete review by ${review.name}?`)) return;
    try {
      await adminFetch(`/api/admin/reviews/${review.id}`, { method: "DELETE" });
      setMessage("Review deleted.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Reviews</h1>
      {message && <p className={styles.message}>{message}</p>}
      {loading ? (
        <p className={styles.mutedText}>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p className={styles.mutedText}>No reviews yet.</p>
      ) : (
        <div className={`${styles.grid} ${styles.gridTwo}`}>
          {reviews.map((review) => (
            <Card key={review.id} className={styles.card}>
              <div className={styles.rowBetween}>
                <h3 className={styles.cardTitle}>{review.name}</h3>
                <Badge tone="amber">{review.rating}/5</Badge>
              </div>
              <p className={styles.text}>{review.text}</p>
              <p className={styles.smallText}>
                {review.product ? review.product.name : "Store review"} ·{" "}
                {new Date(review.createdAt).toLocaleDateString()} ·{" "}
                <Badge tone={review.isPublished ? "green" : "rose"}>
                  {review.isPublished ? "Published" : "Hidden"}
                </Badge>
              </p>
              <div className={styles.actions}>
                <Button variant="quiet" size="sm" onClick={() => void togglePublished(review)}>
                  {review.isPublished ? "Unpublish" : "Publish"}
                </Button>
                <Button variant="danger" size="sm" onClick={() => void handleDelete(review)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
