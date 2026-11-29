import { describe, expect, it } from "vitest";
import { formatPaise, percentDiscountPaise, toPaise } from "./money";

describe("money helpers", () => {
  it("converts rupees to integer paise", () => {
    expect(toPaise(450)).toBe(45000);
    expect(toPaise("1,299.50")).toBe(129950);
    expect(toPaise("₹0.99")).toBe(99);
  });

  it("rejects invalid money values", () => {
    expect(() => toPaise("12.345")).toThrow(/Invalid money value/);
    expect(() => toPaise("free")).toThrow(/Invalid money value/);
  });

  it("caps percent discounts", () => {
    expect(percentDiscountPaise(45000, 1000)).toBe(4500);
    expect(percentDiscountPaise(45000, 1000, 3000)).toBe(3000);
  });

  it("formats paise for display only", () => {
    expect(formatPaise(129950)).toContain("1,299.50");
  });
});
