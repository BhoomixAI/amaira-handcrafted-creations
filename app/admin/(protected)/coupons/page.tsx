"use client";

import { useEffect, useState, type FormEvent } from "react";

import { adminFetch, paiseToRupees, rupeesToPaise } from "@/components/admin/api";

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
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Coupons</h1>
        <button
          className="rounded bg-black px-4 py-2 text-white"
          onClick={() => setForm({ ...emptyForm })}
        >
          New coupon
        </button>
      </div>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}

      {form && (
        <form onSubmit={handleSubmit} className="mb-6 grid gap-3 rounded border bg-white p-4">
          <h2 className="text-lg font-semibold">{form.id ? "Edit coupon" : "New coupon"}</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Code
              <input
                required
                className="mt-1 w-full rounded border p-2"
                value={form.code}
                onChange={(event) => update("code", event.target.value.toUpperCase())}
              />
            </label>
            <label>
              Type
              <select
                className="mt-1 w-full rounded border p-2"
                value={form.type}
                onChange={(event) => update("type", event.target.value as "PERCENT" | "FLAT")}
              >
                <option value="PERCENT">Percent</option>
                <option value="FLAT">Flat amount</option>
              </select>
            </label>
          </div>
          <label>
            Description
            <textarea
              className="mt-1 w-full rounded border p-2"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </label>
          <div className="grid gap-3 md:grid-cols-3">
            <label>
              {form.type === "PERCENT" ? "Percent off" : "Amount off (₹)"}
              <input
                required
                type="number"
                min="0"
                step="0.01"
                className="mt-1 w-full rounded border p-2"
                value={form.value}
                onChange={(event) => update("value", event.target.value)}
              />
            </label>
            <label>
              Min order (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                className="mt-1 w-full rounded border p-2"
                value={form.minOrderRupees}
                onChange={(event) => update("minOrderRupees", event.target.value)}
              />
            </label>
            <label>
              Max discount (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                className="mt-1 w-full rounded border p-2"
                value={form.maxDiscountRupees}
                onChange={(event) => update("maxDiscountRupees", event.target.value)}
              />
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Starts at
              <input
                type="datetime-local"
                className="mt-1 w-full rounded border p-2"
                value={form.startsAt}
                onChange={(event) => update("startsAt", event.target.value)}
              />
            </label>
            <label>
              Ends at
              <input
                type="datetime-local"
                className="mt-1 w-full rounded border p-2"
                value={form.endsAt}
                onChange={(event) => update("endsAt", event.target.value)}
              />
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <label>
              Usage limit
              <input
                type="number"
                min="1"
                className="mt-1 w-full rounded border p-2"
                value={form.usageLimit}
                onChange={(event) => update("usageLimit", event.target.value)}
              />
            </label>
            <label>
              Per customer limit
              <input
                type="number"
                min="1"
                className="mt-1 w-full rounded border p-2"
                value={form.perCustomerLimit}
                onChange={(event) => update("perCustomerLimit", event.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 self-end">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => update("isActive", event.target.checked)}
              />
              Active
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded bg-black px-4 py-2 text-white">
              {form.id ? "Save changes" : "Create coupon"}
            </button>
            <button type="button" className="rounded border px-4 py-2" onClick={() => setForm(null)}>
              Close
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading coupons...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {coupons.map((coupon) => (
            <article key={coupon.id} className="rounded border bg-white p-4">
              <h3 className="font-semibold">{coupon.code}</h3>
              <p className="text-sm text-gray-600">{coupon.description || "No description"}</p>
              <p className="mt-1">
                {valueLabel(coupon)}
                {coupon.minOrderValuePaise > 0 &&
                  ` above ₹${paiseToRupees(coupon.minOrderValuePaise)}`}
                {coupon.maxDiscountPaise !== null &&
                  ` max ₹${paiseToRupees(coupon.maxDiscountPaise)}`}
              </p>
              <p className="text-sm">
                {coupon.usageCount} uses · {coupon.isActive ? "Active" : "Inactive"}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  className="rounded border px-3 py-1 text-sm"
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
                </button>
                <button
                  className="rounded border px-3 py-1 text-sm text-red-600"
                  onClick={() => void handleDelete(coupon)}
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
