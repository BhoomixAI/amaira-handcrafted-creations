"use client";

import { useEffect, useState, type FormEvent } from "react";

import { adminFetch, paiseToRupees, rupeesToPaise } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Badge, Button, Card, SelectField, TextAreaField, TextField } from "@/components/ui";

type Coupon = {
  id: string;
  code: string;
  description: string | null;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrderValuePaise: number;
  maxDiscountPaise: number | null;
  startsAt: string | null;
  endsAt: string | null;
  usageLimit: number | null;
  perCustomerLimit: number | null;
  isActive: boolean;
  usageCount: number;
};

type CouponForm = {
  id?: string;
  code: string;
  description: string;
  type: "PERCENT" | "FLAT";
  value: string;
  minOrderRupees: string;
  maxDiscountRupees: string;
  startsAt: string;
  endsAt: string;
  usageLimit: string;
  perCustomerLimit: string;
  isActive: boolean;
};

const emptyForm: CouponForm = {
  code: "",
  description: "",
  type: "PERCENT",
  value: "",
  minOrderRupees: "",
  maxDiscountRupees: "",
  startsAt: "",
  endsAt: "",
  usageLimit: "",
  perCustomerLimit: "",
  isActive: true,
};

function toLocalInput(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [form, setForm] = useState<CouponForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const result = await adminFetch<{ coupons: Coupon[] }>("/api/admin/coupons");
      setCoupons(result.coupons);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load coupons");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  function update<K extends keyof CouponForm>(key: K, value: CouponForm[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setMessage("");
    try {
      const payload = {
        code: form.code,
        description: form.description || undefined,
        type: form.type,
        value:
          form.type === "PERCENT"
            ? Math.round(Number(form.value) * 100)
            : rupeesToPaise(form.value),
        minOrderValuePaise: form.minOrderRupees ? rupeesToPaise(form.minOrderRupees) : 0,
        maxDiscountPaise: form.maxDiscountRupees ? rupeesToPaise(form.maxDiscountRupees) : null,
        startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        perCustomerLimit: form.perCustomerLimit ? Number(form.perCustomerLimit) : null,
        isActive: form.isActive,
      };

      if (form.id) {
        await adminFetch(`/api/admin/coupons/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Coupon updated.");
      } else {
        await adminFetch("/api/admin/coupons", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Coupon created.");
      }
      setForm(null);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    }
  }

  async function handleDelete(coupon: Coupon) {
    if (!window.confirm(`Delete ${coupon.code}?`)) return;
    try {
      await adminFetch(`/api/admin/coupons/${coupon.id}`, { method: "DELETE" });
      setMessage("Coupon deleted.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  function valueLabel(coupon: Coupon): string {
    return coupon.type === "PERCENT"
      ? `${coupon.value / 100}%`
      : `₹${paiseToRupees(coupon.value)}`;
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Coupons</h1>
        <Button onClick={() => setForm({ ...emptyForm })}>New coupon</Button>
      </div>
      {message && <p className={styles.message}>{message}</p>}

      {form && (
        <form onSubmit={handleSubmit} className={styles.panel}>
          <h2 className={styles.panelTitle}>{form.id ? "Edit coupon" : "New coupon"}</h2>
          <div className={styles.fields}>
            <div className={`${styles.grid} ${styles.gridTwo}`}>
              <TextField
                label="Code"
                required
                value={form.code}
                onChange={(event) => update("code", event.target.value.toUpperCase())}
              />
              <SelectField
                label="Type"
                value={form.type}
                onChange={(event) => update("type", event.target.value as "PERCENT" | "FLAT")}
              >
                <option value="PERCENT">Percent</option>
                <option value="FLAT">Flat amount</option>
              </SelectField>
            </div>
            <TextAreaField
              label="Description"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
            <div className={`${styles.grid} ${styles.gridThree}`}>
              <TextField
                label={form.type === "PERCENT" ? "Percent off" : "Amount off (₹)"}
                required
                type="number"
                min="0"
                step="0.01"
                value={form.value}
                onChange={(event) => update("value", event.target.value)}
              />
              <TextField
                label="Min order (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.minOrderRupees}
                onChange={(event) => update("minOrderRupees", event.target.value)}
              />
              <TextField
                label="Max discount (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.maxDiscountRupees}
                onChange={(event) => update("maxDiscountRupees", event.target.value)}
              />
            </div>
            <div className={`${styles.grid} ${styles.gridTwo}`}>
              <TextField
                label="Starts at"
                type="datetime-local"
                value={form.startsAt}
                onChange={(event) => update("startsAt", event.target.value)}
              />
              <TextField
                label="Ends at"
                type="datetime-local"
                value={form.endsAt}
                onChange={(event) => update("endsAt", event.target.value)}
              />
            </div>
            <div className={`${styles.grid} ${styles.gridThree}`}>
              <TextField
                label="Usage limit"
                type="number"
                min="1"
                value={form.usageLimit}
                onChange={(event) => update("usageLimit", event.target.value)}
              />
              <TextField
                label="Per customer limit"
                type="number"
                min="1"
                value={form.perCustomerLimit}
                onChange={(event) => update("perCustomerLimit", event.target.value)}
              />
              <div className={styles.checks}>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => update("isActive", event.target.checked)}
                  />
                  Active
                </label>
              </div>
            </div>
            <div className={styles.actions}>
              <Button type="submit">{form.id ? "Save changes" : "Create coupon"}</Button>
              <Button type="button" variant="quiet" onClick={() => setForm(null)}>
                Close
              </Button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <p className={styles.mutedText}>Loading coupons...</p>
      ) : (
        <div className={`${styles.grid} ${styles.gridTwo}`}>
          {coupons.map((coupon) => (
            <Card key={coupon.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{coupon.code}</h3>
              <p className={styles.mutedText}>{coupon.description || "No description"}</p>
              <p className={styles.text}>
                {valueLabel(coupon)}
                {coupon.minOrderValuePaise > 0 &&
                  ` above ₹${paiseToRupees(coupon.minOrderValuePaise)}`}
                {coupon.maxDiscountPaise !== null &&
                  ` max ₹${paiseToRupees(coupon.maxDiscountPaise)}`}
              </p>
              <p className={styles.smallText}>
                {coupon.usageCount} uses ·{" "}
                <Badge tone={coupon.isActive ? "green" : "rose"}>
                  {coupon.isActive ? "Active" : "Inactive"}
                </Badge>
              </p>
              <div className={styles.actions}>
                <Button
                  variant="quiet"
                  size="sm"
                  onClick={() =>
                    setForm({
                      id: coupon.id,
                      code: coupon.code,
                      description: coupon.description ?? "",
                      type: coupon.type,
                      value:
                        coupon.type === "PERCENT"
                          ? String(coupon.value / 100)
                          : paiseToRupees(coupon.value),
                      minOrderRupees: coupon.minOrderValuePaise
                        ? paiseToRupees(coupon.minOrderValuePaise)
                        : "",
                      maxDiscountRupees:
                        coupon.maxDiscountPaise === null
                          ? ""
                          : paiseToRupees(coupon.maxDiscountPaise),
                      startsAt: toLocalInput(coupon.startsAt),
                      endsAt: toLocalInput(coupon.endsAt),
                      usageLimit: coupon.usageLimit === null ? "" : String(coupon.usageLimit),
                      perCustomerLimit:
                        coupon.perCustomerLimit === null ? "" : String(coupon.perCustomerLimit),
                      isActive: coupon.isActive,
                    })
                  }
                >
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => void handleDelete(coupon)}>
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
