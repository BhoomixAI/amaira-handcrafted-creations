import { describe, expect, it } from "vitest";
import { serializeCart } from "./cart";

describe("cart serialization", () => {
  it("uses server-side prices and clamps quantities to stock", () => {
    const cart = {
      id: "cart-1",
      couponCode: null,
      items: [
        {
          id: "item-1",
          variantId: "variant-1",
          quantity: 5,
          variant: {
            productId: "product-1",
            priceOverride: 15000,
            stock: 2,
            name: "Rose",
            product: {
              name: "Pipe-cleaner rose",
              slug: "pipe-cleaner-rose",
              images: [{ url: "https://example.com/rose.jpg" }],
            },
          },
        },
      ],
    } as unknown as Parameters<typeof serializeCart>[0];

    const result = serializeCart(cart);

    expect(result.items[0]).toMatchObject({
      unitPricePaise: 15000,
      quantity: 2,
      requestedQuantity: 5,
      maxQuantity: 2,
      lineTotalPaise: 30000,
      clamped: true,
    });
    expect(result.subtotalPaise).toBe(30000);
    expect(result.clamped).toBe(true);
  });
});
