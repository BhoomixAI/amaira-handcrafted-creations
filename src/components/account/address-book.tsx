"use client";

import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Address } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, Card, Skeleton, TextField } from "@/components/ui";
import { useToast } from "@/components/providers/toast";
import styles from "./account.module.css";

type EditState = { mode: "new" } | { mode: "edit"; address: Address } | null;

export function AddressBook() {
  const { toast } = useToast();
  const addresses = useApi<{ addresses: Address[] }>("/api/me/addresses");
  const [editing, setEditing] = useState<EditState>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function remove(address: Address) {
    if (!window.confirm(`Delete the address for ${address.name}?`)) return;
    setDeletingId(address.id);
    try {
      await api.delete(`/api/me/addresses/${address.id}`);
      toast("Address deleted");
      addresses.refresh();
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setDeletingId(null);
    }
  }

  function done() {
    setEditing(null);
    addresses.refresh();
  }

  return (
    <Card className={styles.panel}>
      <div className={styles.rowBetween}>
        <h2 className={styles.panelTitle}>Saved addresses</h2>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setEditing({ mode: "new" })}
          type="button"
        >
          Add address
        </Button>
      </div>

      {editing ? (
        <AddressForm
          key={editing.mode === "edit" ? editing.address.id : "new"}
          address={editing.mode === "edit" ? editing.address : null}
          onDone={done}
          onCancel={() => setEditing(null)}
        />
      ) : null}

      {addresses.loading ? (
        <div className={styles.addressGrid} aria-busy="true">
          <Skeleton height={150} radius={16} />
          <Skeleton height={150} radius={16} />
        </div>
      ) : addresses.error ? (
        <p className={styles.emptyNote}>{addresses.error}</p>
      ) : (addresses.data?.addresses.length ?? 0) === 0 ? (
        <p className={styles.emptyNote}>
          No saved addresses yet. Add one now and checkout will be quicker next time.
        </p>
      ) : (
        <div className={styles.addressGrid}>
          {addresses.data?.addresses.map((address) => (
            <div
              key={address.id}
              className={`${styles.addressCard} ${
                address.isDefault ? styles.addressCardDefault : ""
              }`}
            >
              <strong>
                {address.name} {address.isDefault ? "· Default" : ""}
              </strong>
              <span className={styles.muted}>{address.phone}</span>
              <span>
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}
              </span>
              {address.landmark ? <span>Near {address.landmark}</span> : null}
              <span>
                {address.city}, {address.state} {address.pincode}
              </span>
              <div className={styles.addressActions}>
                <Button
                  variant="quiet"
                  size="sm"
                  type="button"
                  onClick={() => setEditing({ mode: "edit", address })}
                >
                  Edit
                </Button>
                <Button
                  variant="quiet"
                  size="sm"
                  type="button"
                  loading={deletingId === address.id}
                  onClick={() => remove(address)}
                >
                  Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function AddressForm({
  address,
  onDone,
  onCancel,
}: {
  address: Address | null;
  onDone: () => void;
  onCancel: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: address?.name ?? "",
    phone: address?.phone ?? "",
    line1: address?.line1 ?? "",
    line2: address?.line2 ?? "",
    landmark: address?.landmark ?? "",
    city: address?.city ?? "Delhi",
    state: address?.state ?? "Delhi",
    pincode: address?.pincode ?? "",
  });
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const body = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      line1: form.line1.trim(),
      line2: form.line2.trim() || undefined,
      landmark: form.landmark.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      isDefault,
    };
    try {
      if (address) {
        await api.patch(`/api/me/addresses/${address.id}`, body);
        toast("Address updated");
      } else {
        await api.post("/api/me/addresses", body);
        toast("Address added");
      }
      onDone();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={save}>
      <div className={styles.formGrid}>
        <TextField
          label="Name"
          value={form.name}
          onChange={(event) => update("name", event.target.value)}
          required
          autoComplete="name"
        />
        <TextField
          label="Phone"
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={(event) => update("phone", event.target.value)}
          required
          autoComplete="tel"
        />
      </div>
      <TextField
        label="Address"
        value={form.line1}
        onChange={(event) => update("line1", event.target.value)}
        required
        autoComplete="address-line1"
      />
      <div className={styles.formGrid}>
        <TextField
          label="Flat, floor or building (optional)"
          value={form.line2}
          onChange={(event) => update("line2", event.target.value)}
          autoComplete="address-line2"
        />
        <TextField
          label="Landmark (optional)"
          value={form.landmark}
          onChange={(event) => update("landmark", event.target.value)}
        />
        <TextField
          label="City"
          value={form.city}
          onChange={(event) => update("city", event.target.value)}
          required
          autoComplete="address-level2"
        />
        <TextField
          label="State"
          value={form.state}
          onChange={(event) => update("state", event.target.value)}
          required
          autoComplete="address-level1"
        />
        <TextField
          label="PIN code"
          inputMode="numeric"
          maxLength={6}
          value={form.pincode}
          onChange={(event) => update("pincode", event.target.value.replace(/\D/g, "").slice(0, 6))}
          required
          autoComplete="postal-code"
        />
      </div>
      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(event) => setIsDefault(event.target.checked)}
        />
        Make this my default address
      </label>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.formActions}>
        <Button type="submit" loading={busy}>
          Save address
        </Button>
        <Button type="button" variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
