"use client";

import { useEffect, useState } from "react";

import styles from "@/components/admin/admin.module.css";
import { Button, SelectField, TextAreaField, TextField } from "@/components/ui";

type Settings = {
  porterSameDayFee: number;
  standardFee: number;
  freeStandardDeliveryAbove: number;
  porterAllowedPincodePrefixes: string[];
  codEnabled: boolean;
  codMaxOrderValue: number | null;
  razorpayEnabled: boolean;
  autoCancelUnpaidAfterMinutes: number;
  shopName: string;
  shopPhone: string | null;
  whatsappNumber: string | null;
  shopEmail: string | null;
  instagramUrl: string | null;
  addressText: string | null;
  founderStory: string | null;
  shippingPolicy: string | null;
  returnsPolicy: string | null;
  cancellationPolicy: string | null;
  featuredCouponCode: string | null;
};

const defaults: Settings = {
  porterSameDayFee: 9900,
  standardFee: 6000,
  freeStandardDeliveryAbove: 99900,
  porterAllowedPincodePrefixes: ["11"],
  codEnabled: true,
  codMaxOrderValue: null,
  razorpayEnabled: true,
  autoCancelUnpaidAfterMinutes: 30,
  shopName: "Amaira Handcraft Creation",
  shopPhone: "",
  whatsappNumber: "",
  shopEmail: "",
  instagramUrl: "https://www.instagram.com/amairahandcraft_creation/",
  addressText: "",
  founderStory: "",
  shippingPolicy: "",
  returnsPolicy: "",
  cancellationPolicy: "",
  featuredCouponCode: null,
};

type CouponOption = {
  id: string;
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
};

function couponLabel(coupon: CouponOption): string {
  const discount =
    coupon.type === "PERCENT"
      ? `${coupon.value / 100}% off`
      : `₹${(coupon.value / 100).toFixed(2).replace(/\.00$/, "")} off`;
  return `${coupon.code} (${discount})`;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [coupons, setCoupons] = useState<CouponOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/coupons").then((r) => r.json()),
    ])
      .then(([settingsData, couponsData]) => {
        if (settingsData?.settings) setSettings({ ...defaults, ...settingsData.settings });
        if (Array.isArray(couponsData?.coupons)) setCoupons(couponsData.coupons);
      })
      .finally(() => setLoading(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const d = await res.json();
    if (res.ok && d?.settings) {
      setSettings({ ...defaults, ...d.settings });
      setMsg("Saved.");
    } else {
      setMsg(d?.error || "Save failed.");
    }
    setSaving(false);
  }

  if (loading)
    return (
      <main className={styles.page}>
        <p className={styles.text}>Loading settings…</p>
      </main>
    );

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    setSettings((s) => ({ ...s, [k]: v }));

  return (
    <main className={styles.page}>
      <h1 className={styles.pageTitle}>Store settings</h1>
      {msg && <p className={styles.message}>{msg}</p>}
      <form onSubmit={save} className={styles.fields}>
        <TextField
          label="Shop name"
          value={settings.shopName}
          onChange={(e) => set("shopName", e.target.value)}
        />
        <TextField
          label="Shop phone"
          value={settings.shopPhone ?? ""}
          onChange={(e) => set("shopPhone", e.target.value || null)}
        />
        <TextField
          label="WhatsApp"
          value={settings.whatsappNumber ?? ""}
          onChange={(e) => set("whatsappNumber", e.target.value || null)}
        />
        <TextField
          label="Shop email"
          value={settings.shopEmail ?? ""}
          onChange={(e) => set("shopEmail", e.target.value)}
        />
        <TextField
          label="Instagram URL"
          value={settings.instagramUrl ?? ""}
          onChange={(e) => set("instagramUrl", e.target.value)}
        />
        <TextAreaField
          label="Address"
          value={settings.addressText ?? ""}
          onChange={(e) => set("addressText", e.target.value || null)}
        />
        <TextAreaField
          label="Founder story"
          value={settings.founderStory ?? ""}
          onChange={(e) => set("founderStory", e.target.value || null)}
        />
        <TextAreaField
          label="Shipping policy"
          value={settings.shippingPolicy ?? ""}
          onChange={(e) => set("shippingPolicy", e.target.value || null)}
        />
        <TextAreaField
          label="Returns policy"
          value={settings.returnsPolicy ?? ""}
          onChange={(e) => set("returnsPolicy", e.target.value || null)}
        />
        <TextAreaField
          label="Cancellation policy"
          value={settings.cancellationPolicy ?? ""}
          onChange={(e) => set("cancellationPolicy", e.target.value || null)}
        />
        <SelectField
          label="Featured coupon (home banner)"
          value={settings.featuredCouponCode ?? ""}
          onChange={(e) => set("featuredCouponCode", e.target.value || null)}
        >
          <option value="">No featured coupon</option>
          {coupons.map((coupon) => (
            <option key={coupon.id} value={coupon.code}>
              {couponLabel(coupon)}
              {!coupon.isActive ? " (inactive)" : ""}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Porter same-day fee (paise)"
          type="number"
          value={settings.porterSameDayFee}
          onChange={(e) => set("porterSameDayFee", Number(e.target.value))}
        />
        <TextField
          label="Standard fee (paise)"
          type="number"
          value={settings.standardFee}
          onChange={(e) => set("standardFee", Number(e.target.value))}
        />
        <TextField
          label="Free standard delivery above (paise)"
          type="number"
          value={settings.freeStandardDeliveryAbove}
          onChange={(e) => set("freeStandardDeliveryAbove", Number(e.target.value))}
        />
        <TextField
          label="Porter pincode prefixes (comma separated)"
          value={settings.porterAllowedPincodePrefixes.join(",")}
          onChange={(e) =>
            set(
              "porterAllowedPincodePrefixes",
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            )
          }
        />
        <label>
          <input
            type="checkbox"
            checked={settings.codEnabled}
            onChange={(e) => set("codEnabled", e.target.checked)}
          />{" "}
          COD enabled
        </label>
        <TextField
          label="COD max order value (paise, blank = no limit)"
          type="number"
          value={settings.codMaxOrderValue ?? ""}
          onChange={(e) =>
            set("codMaxOrderValue", e.target.value === "" ? null : Number(e.target.value))
          }
        />
        <label>
          <input
            type="checkbox"
            checked={settings.razorpayEnabled}
            onChange={(e) => set("razorpayEnabled", e.target.checked)}
          />{" "}
          Razorpay enabled
        </label>
        <TextField
          label="Auto-cancel unpaid after (minutes)"
          type="number"
          value={settings.autoCancelUnpaidAfterMinutes}
          onChange={(e) => set("autoCancelUnpaidAfterMinutes", Number(e.target.value))}
        />
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </form>
    </main>
  );
}
