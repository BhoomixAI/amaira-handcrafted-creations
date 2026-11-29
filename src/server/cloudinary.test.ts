import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { buildCloudinarySignature, isCloudinaryUrl } from "./cloudinary";

describe("Cloudinary helpers", () => {
  it("signs sorted parameters with the API secret", () => {
    const params = { timestamp: 123, folder: "amaira/products", public_id: "p1" };
    const expected = createHash("sha1")
      .update("folder=amaira/products&public_id=p1&timestamp=123secret")
      .digest("hex");
    expect(buildCloudinarySignature(params, "secret")).toBe(expected);
  });

  it("only accepts Cloudinary HTTPS image URLs", () => {
    expect(isCloudinaryUrl("https://res.cloudinary.com/demo/image/upload/a.jpg")).toBe(true);
    expect(isCloudinaryUrl("http://res.cloudinary.com/demo/image/upload/a.jpg")).toBe(false);
    expect(isCloudinaryUrl("https://example.com/a.jpg")).toBe(false);
  });
});
