"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import { adminFetch, paiseToRupees, rupeesToPaise } from "@/components/admin/api";

type CustomRequest = {
  id: string;
  requestNumber: string;
  status: string;
  statusLabel: string;
  name: string;
  phone: string;
  email: string | null;
  occasion: string | null;
  itemType: string | null;
  colours: string | null;
  budgetPaise: number | null;
  budgetText: string | null;
  neededBy: string | null;
  quantity: number;
  description: string;
  quotedPricePaise: number | null;
  ownerNotes: string | null;
  customerMessage: string | null;
  createdAt: string;
  images: Array<{ id: string; url: string }>;
};

const statuses = ["NEW", "QUOTED", "ACCEPTED", "IN_PROGRESS", "DONE", "DECLINED"];

export default function CustomRequestsDetailPage() {
  const params = useParams() as { requestNumber: string };
  const requestNumber = params.requestNumber;
  const [request, setRequest] = useState<CustomRequest | null>(null);
  const [status, setStatus] = useState("NEW");
  const [quotedPrice, setQuotedPrice] = useState("");
  const [ownerNotes, setOwnerNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    if (!requestNumber) return;
    try {
      const result = await adminFetch<{ request: CustomRequest }>(
        `/api/admin/custom-requests/${encodeURIComponent(requestNumber)}`,
      );
      setRequest(result.request);
      setStatus(result.request.status);
      setQuotedPrice(paiseToRupees(result.request.quotedPricePaise));
      setOwnerNotes(result.request.ownerNotes ?? "");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load request");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [requestNumber]);

  async function handleSave() {
    if (!request) return;
    try {
      const result = await adminFetch<{ request: CustomRequest }>(
        `/api/admin/custom-requests/${encodeURIComponent(request.requestNumber)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status,
            quotedPricePaise: quotedPrice ? rupeesToPaise(quotedPrice) : null,
            ownerNotes,
          }),
        },
      );
      setRequest(result.request);
      setMessage("Request updated.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update request");
    }
  }

  if (loading) return <main className="p-6">Loading custom request...</main>;
  if (!request) return <main className="p-6">{message || "Custom request not found."}</main>;

  return (
    <main className="mx-auto max-w-5xl p-6">
      <Link href="/admin/custom-requests" className="text-sm underline">
        Back to custom requests
      </Link>
      <h1 className="mb-2 mt-3 text-2xl font-bold">Custom request {request.requestNumber}</h1>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Customer</h2>
          <p>{request.name}</p>
          <p>{request.phone}</p>
          <p>{request.email || "No email"}</p>
          <p className="mt-2 text-sm">
            Submitted {new Date(request.createdAt).toLocaleString()}
          </p>
        </section>
        <section className="rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Request</h2>
          <p>Quantity: {request.quantity}</p>
          {request.occasion && <p>Occasion: {request.occasion}</p>}
          {request.itemType && <p>Item: {request.itemType}</p>}
          {request.colours && <p>Colours: {request.colours}</p>}
          {request.budgetPaise !== null && (
            <p>Budget: ₹{paiseToRupees(request.budgetPaise)}</p>
          )}
          {request.budgetText && <p>Budget note: {request.budgetText}</p>}
          {request.neededBy && (
            <p>Needed by: {new Date(request.neededBy).toLocaleDateString()}</p>
          )}
          <p className="mt-2 text-sm">{request.description}</p>
        </section>
      </div>

      <section className="mt-4 rounded border bg-white p-4">
        <h2 className="mb-2 font-semibold">Owner actions</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <label>
            Status
            <select
              className="mt-1 w-full rounded border p-2"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {value.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quoted price (₹)
            <input
              type="number"
              min="0"
              step="0.01"
              className="mt-1 w-full rounded border p-2"
              value={quotedPrice}
              onChange={(event) => setQuotedPrice(event.target.value)}
            />
          </label>
          <button className="self-end rounded bg-black px-4 py-2 text-white" onClick={() => void handleSave()}>
            Save
          </button>
        </div>
        <label className="mt-3 block">
          Owner notes
          <textarea
            className="mt-1 w-full rounded border p-2"
            value={ownerNotes}
            onChange={(event) => setOwnerNotes(event.target.value)}
          />
        </label>
      </section>

      {request.images.length > 0 && (
        <section className="mt-4 rounded border bg-white p-4">
          <h2 className="mb-2 font-semibold">Reference images</h2>
          <div className="flex flex-wrap gap-2">
            {request.images.map((image) => (
              <img key={image.id} src={image.url} alt="" className="h-32 w-32 rounded object-cover" />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
