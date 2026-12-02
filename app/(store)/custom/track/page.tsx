"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/footer";
import { SiteHeader } from "@/components/layout/header";

type TrackedRequest = {
  requestNumber: string;
  status: string;
  statusLabel: string;
  name: string;
  phone: string;
  itemType: string | null;
  description: string;
  quotedPricePaise: number | null;
  ownerNotes: string | null;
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
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-xl p-6">
        <h1 className="text-2xl font-bold">Track your custom request</h1>
        <p className="mt-2 text-sm text-gray-600">
          Enter your request number and the phone number used when you submitted it.
        </p>

        <form onSubmit={handleTrack} className="mt-6 grid gap-3">
          <label>
            Request number
            <input
              required
              className="mt-1 w-full rounded border p-2"
              value={requestNumber}
              onChange={(event) => setRequestNumber(event.target.value.toUpperCase())}
              placeholder="CR-01"
            />
          </label>
          <label>
            Phone
            <input
              required
              type="tel"
              className="mt-1 w-full rounded border p-2"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+91 98765 43210"
            />
          </label>
          <button type="submit" disabled={loading} className="rounded bg-black px-4 py-2 text-white">
            {loading ? "Checking..." : "Track request"}
          </button>
        </form>

        {message && <p className="mt-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}

        {request && (
          <section className="mt-6 rounded border bg-white p-4">
            <h2 className="text-lg font-semibold">{request.requestNumber}</h2>
            <p>Status: {request.statusLabel}</p>
            <p>Name: {request.name}</p>
            <p>Phone: {request.phone}</p>
            {request.itemType && <p>Item: {request.itemType}</p>}
            <p className="mt-2 text-sm">{request.description}</p>
            {request.quotedPricePaise !== null && (
              <p className="mt-2">Quote: ₹{(request.quotedPricePaise / 100).toFixed(2)}</p>
            )}
            {request.ownerNotes && <p className="mt-2">Note: {request.ownerNotes}</p>}
            {request.images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {request.images.map((image) => (
                  <img
                    key={image.id}
                    src={image.url}
                    alt=""
                    className="h-24 w-24 rounded object-cover"
                  />
                ))}
              </div>
            )}
          </section>
        )}

        <Link href="/custom" className="mt-6 inline-block underline">
          Back to custom request
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}
