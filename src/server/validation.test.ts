import { describe, expect, it } from "vitest";
import { normalisePhone, normalisePincode, slugify } from "./validation";

describe("Indian contact validation", () => {
  it("normalises phones with +91, 91 and 0 prefixes", () => {
    expect(normalisePhone("9876543210")).toBe("9876543210");
    expect(normalisePhone("+91 98765 43210")).toBe("9876543210");
    expect(normalisePhone("919876543210")).toBe("9876543210");
    expect(normalisePhone("09876543210")).toBe("9876543210");
  });

  it("rejects invalid phones", () => {
    expect(normalisePhone("1234567890")).toBeNull();
    expect(normalisePhone("98765")).toBeNull();
  });

  it("validates six digit PIN codes", () => {
    expect(normalisePincode("110024")).toBe("110024");
    expect(normalisePincode("11002")).toBeNull();
    expect(normalisePincode("11002A")).toBeNull();
  });

  it("slugifies names", () => {
    expect(slugify("Flowers & Bouquets")).toBe("flowers-bouquets");
  });
});
