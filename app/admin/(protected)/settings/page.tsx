"use client";

import { useEffect, useState } from "react";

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
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d?.settings) setSettings({ ...defaults, ...d.settings });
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

  if (loading) return <main style={{ padding: 24 }}>Loading settings…</main>;

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    setSettings((s) => ({ ...s, [k]: v }));

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto" }}>
      <h1>Store settings</h1>
      {msg && <p>{msg}</p>}
      <form onSubmit={save} style={{ display: "grid", gap: 12 }}>
        <label>Shop name<input value={settings.shopName} onChange={(e) => set("shopName", e.target.value)} /></label>
        <label>Shop phone<input value={settings.shopPhone ?? ""} onChange={(e) => set("shopPhone", e.target.value || null)} /></label>
        <label>WhatsApp<input value={settings.whatsappNumber ?? ""} onChange={(e) => set("whatsappNumber", e.target.value || null)} /></label>
        <label>Shop email<input value={settings.shopEmail ?? ""} onChange={(e) => set("shopEmail", e.target.value)} /></label>
        <label>Instagram URL<input value={settings.instagramUrl ?? ""} onChange={(e) => set("instagramUrl", e.target.value)} /></label>
        <label>Address<textarea value={settings.addressText ?? ""} onChange={(e) => set("addressText", e.target.value || null)} /></label>
        <label>Founder story<textarea value={settings.founderStory ?? ""} onChange={(e) => set("founderStory", e.target.value || null)} /></label>
        <label>Shipping policy<textarea value={settings.shippingPolicy ?? ""} onChange={(e) => set("shippingPolicy", e.target.value || null)} /></label>
        <label>Returns policy<textarea value={settings.returnsPolicy ?? ""} onChange={(e) => set("returnsPolicy", e.target.value || null)} /></label>
        <label>Cancellation policy<textarea value={settings.cancellationPolicy ?? ""} onChange={(e) => set("cancellationPolicy", e.target.value || null)} /></label>
        <label>Porter same-day fee (paise)<input type="number" value={settings.porterSameDayFee} onChange={(e) => set("porterSameDayFee", Number(e.target.value))} /></label>
        <label>Standard fee (paise)<input type="number" value={settings.standardFee} onChange={(e) => set("standardFee", Number(e.target.value))} /></label>
        <label>Free standard delivery above (paise)<input type="number" value={settings.freeStandardDeliveryAbove} onChange={(e) => set("freeStandardDeliveryAbove", Number(e.target.value))} /></label>
        <label>Porter pincode prefixes (comma separated)<input value={settings.porterAllowedPincodePrefixes.join(",")} onChange={(e) => set("porterAllowedPincodePrefixes", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} /></label>
        <label><input type="checkbox" checked={settings.codEnabled} onChange={(e) => set("codEnabled", e.target.checked)} /> COD enabled</label>
        <label>COD max order value (paise, blank = no limit)<input type="number" value={settings.codMaxOrderValue ?? ""} onChange={(e) => set("codMaxOrderValue", e.target.value === "" ? null : Number(e.target.value))} /></label>
        <label><input type="checkbox" checked={settings.razorpayEnabled} onChange={(e) => set("razorpayEnabled", e.target.checked)} /> Razorpay enabled</label>
        <label>Auto-cancel unpaid after (minutes)<input type="number" value={settings.autoCancelUnpaidAfterMinutes} onChange={(e) => set("autoCancelUnpaidAfterMinutes", Number(e.target.value))} /></label>
        <button type="submit" disabled={saving}>{saving ? "Saving…" : "Save settings"}</button>
      </form>
    </main>
  );
}
