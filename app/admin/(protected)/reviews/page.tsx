"use client";

import { useEffect, useState } from "react";

import { adminFetch } from "@/components/admin/api";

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
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Reviews</h1>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}
      {loading ? (
        <p>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article key={review.id} className="rounded border bg-white p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="font-semibold">{review.name}</h3>
                <span className="text-sm">{review.rating}/5</span>
              </div>
              <p className="text-sm">{review.text}</p>
              <p className="mt-2 text-xs text-gray-600">
                {review.product ? review.product.name : "Store review"} ·{" "}
                {new Date(review.createdAt).toLocaleDateString()} ·{" "}
                {review.isPublished ? "Published" : "Hidden"}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  className="rounded border px-3 py-1 text-sm"
                  onClick={() => void togglePublished(review)}
                >
                  {review.isPublished ? "Unpublish" : "Publish"}
                </button>
                <button
                  className="rounded border px-3 py-1 text-sm text-red-600"
                  onClick={() => void handleDelete(review)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
