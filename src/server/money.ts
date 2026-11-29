const RUPEE_CLEANUP = /[₹,\s]/g;

export function toPaise(value: string | number): number {
  const text = String(value).replace(RUPEE_CLEANUP, "");
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new Error(`Invalid money value: ${text}`);
  }

  const [rupees, paise = ""] = text.split(".");
  return Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
}

export function formatPaise(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

export function percentDiscountPaise(
  subtotalPaise: number,
  basisPoints: number,
  maxDiscountPaise?: number | null,
): number {
  const raw = Math.round((subtotalPaise * basisPoints) / 10_000);
  if (maxDiscountPaise === null || maxDiscountPaise === undefined) return raw;
  return Math.min(raw, maxDiscountPaise);
}
