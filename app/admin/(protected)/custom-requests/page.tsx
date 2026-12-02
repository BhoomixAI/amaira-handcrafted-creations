"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { adminFetch } from "@/components/admin/api";

type CustomRequest = {
  requestNumber: string;
  status: string;
  statusLabel: string;
  name: string;
  phone: string;
  itemType: string | null;
  createdAt: string;
};

const statuses = ["", "NEW", "QUOTED", "ACCEPTED", "IN_PROGRESS", "DONE", "DECLINED"];

export default function CustomRequestsPage() {
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load(nextStatus = status, nextQuery = query) {
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (nextStatus) params.set("status", nextStatus);
      if (nextQuery) params.set("q", nextQuery);
      const result = await adminFetch<{ data: CustomRequest[] }>(
        `/api/admin/custom-requests?${params.toString()}`,
      );
      setRequests(result.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load custom requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Custom requests</h1>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}
      <form
        className="mb-4 flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load();
        }}
      >
        <input
          className="min-w-48 flex-1 rounded border p-2"
          placeholder="Search request number, name or phone"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          className="rounded border p-2"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            void load(event.target.value, query);
          }}
        >
          {statuses.map((value) => (
            <option key={value} value={value}>
              {value ? value.replaceAll("_", " ") : "All statuses"}
            </option>
          ))}
        </select>
        <button className="rounded bg-black px-4 py-2 text-white" type="submit">
          Search
        </button>
      </form>
      {loading ? (
        <p>Loading custom requests...</p>
      ) : requests.length === 0 ? (
        <p>No custom requests found.</p>
      ) : (
        <div className="grid gap-3">
          {requests.map((request) => (
            <Link
              key={request.requestNumber}
              href={`/admin/custom-requests/${request.requestNumber}`}
              className="rounded border bg-white p-4 hover:border-black"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong>{request.requestNumber}</strong>
                <span className="text-sm">{request.statusLabel}</span>
              </div>
              <p className="text-sm">
                {request.name} · {request.phone}
                {request.itemType ? ` · ${request.itemType}` : ""}
              </p>
              <p className="text-sm">{new Date(request.createdAt).toLocaleString()}</p>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
