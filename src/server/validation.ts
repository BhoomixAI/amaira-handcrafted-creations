export function normalisePhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let phone = digits;

  if (phone.length === 12 && phone.startsWith("91")) phone = phone.slice(2);
  else if (phone.length === 11 && phone.startsWith("0")) phone = phone.slice(1);

  if (!/^[6-9]\d{9}$/.test(phone)) return null;
  return phone;
}

export function normalisePincode(input: string): string | null {
  const pincode = input.trim();
  return /^\d{6}$/.test(pincode) ? pincode : null;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
