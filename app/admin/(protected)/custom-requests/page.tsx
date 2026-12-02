"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { adminFetch } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Badge, Button, SelectField, TextField } from "@/components/ui";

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

  const load = useCallback(
    async (nextStatus = status, nextQuery = query) => {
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
    },
    [query, status],
  );

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Custom requests</h1>
      {message && <p className={styles.message}>{message}</p>}
      <form
        className={styles.toolbar}
        onSubmit={(event) => {
          event.preventDefault();
          void load();
        }}
      >
        <TextField
          label="Search"
          placeholder="Search request number, name or phone"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <SelectField
          label="Status"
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
        </SelectField>
        <Button type="submit">Search</Button>
      </form>
      {loading ? (
        <p className={styles.mutedText}>Loading custom requests...</p>
      ) : requests.length === 0 ? (
        <p className={styles.mutedText}>No custom requests found.</p>
      ) : (
        <div className={styles.rows}>
          {requests.map((request) => (
            <Link
              key={request.requestNumber}
              href={`/admin/custom-requests/${request.requestNumber}`}
              className={`${styles.card} ${styles.cardHover}`}
            >
              <div className={styles.rowBetween}>
                <strong>{request.requestNumber}</strong>
                <Badge tone="amber">{request.statusLabel}</Badge>
              </div>
              <p className={styles.text}>
                {request.name} · {request.phone}
                {request.itemType ? ` · ${request.itemType}` : ""}
              </p>
              <p className={styles.smallText}>{new Date(request.createdAt).toLocaleString()}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
