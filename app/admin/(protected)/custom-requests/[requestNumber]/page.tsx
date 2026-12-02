"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { adminFetch, paiseToRupees, rupeesToPaise } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Button, ButtonLink, SelectField, TextAreaField, TextField } from "@/components/ui";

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

  const load = useCallback(async () => {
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
  }, [requestNumber]);

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, [load]);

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

  if (loading)
    return (
      <div className={styles.page}>
        <p className={styles.mutedText}>Loading custom request...</p>
      </div>
    );
  if (!request)
    return (
      <div className={styles.page}>
        <p className={styles.mutedText}>{message || "Custom request not found."}</p>
      </div>
    );

  return (
    <div className={styles.page}>
      <ButtonLink variant="quiet" size="sm" href="/admin/custom-requests">
        Back to custom requests
      </ButtonLink>
      <h1 className={styles.pageTitle}>Custom request {request.requestNumber}</h1>
      {message && <p className={styles.message}>{message}</p>}

      <div className={`${styles.grid} ${styles.gridTwo}`}>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Customer</h2>
          <div className={styles.rows}>
            <p className={styles.text}>{request.name}</p>
            <p className={styles.text}>{request.phone}</p>
            <p className={styles.text}>{request.email || "No email"}</p>
            <p className={styles.smallText}>
              Submitted {new Date(request.createdAt).toLocaleString()}
            </p>
          </div>
        </section>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Request</h2>
          <div className={styles.rows}>
            <p className={styles.text}>Quantity: {request.quantity}</p>
            {request.occasion && <p className={styles.text}>Occasion: {request.occasion}</p>}
            {request.itemType && <p className={styles.text}>Item: {request.itemType}</p>}
            {request.colours && <p className={styles.text}>Colours: {request.colours}</p>}
            {request.budgetPaise !== null && (
              <p className={styles.text}>Budget: ₹{paiseToRupees(request.budgetPaise)}</p>
            )}
            {request.budgetText && <p className={styles.text}>Budget note: {request.budgetText}</p>}
            {request.neededBy && (
              <p className={styles.text}>
                Needed by: {new Date(request.neededBy).toLocaleDateString()}
              </p>
            )}
            <p className={styles.smallText}>{request.description}</p>
          </div>
        </section>
      </div>

      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>Owner actions</h2>
        <div className={`${styles.grid} ${styles.gridThree}`}>
          <SelectField
            label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </SelectField>
          <TextField
            label="Quoted price (₹)"
            type="number"
            min="0"
            step="0.01"
            value={quotedPrice}
            onChange={(event) => setQuotedPrice(event.target.value)}
          />
          <div className={styles.actions}>
            <Button onClick={() => void handleSave()}>Save</Button>
          </div>
        </div>
        <TextAreaField
          label="Owner notes"
          value={ownerNotes}
          onChange={(event) => setOwnerNotes(event.target.value)}
        />
      </section>

      {request.images.length > 0 && (
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>Reference images</h2>
          <div className={styles.imageGrid}>
            {request.images.map((image) => (
              <div key={image.id} className={styles.imageWrap}>
                {/* eslint-disable-next-line @next/next/no-img-element -- admin preview for user-uploaded remote image */}
                <img src={image.url} alt="" className={styles.thumb} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
