import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../db", () => ({
  prisma: {
    category: { findUnique: vi.fn(), create: vi.fn() },
    product: { findUnique: vi.fn(), create: vi.fn(), count: vi.fn() },
  },
}));

vi.mock("../../cloudinary", () => ({
  isCloudinaryUrl: vi.fn(() => true),
}));

import { isCloudinaryUrl } from "../../cloudinary";
import { prisma } from "../../db";
import { createCategory, createProduct, deleteCategory } from "./catalogue";

const categoryFind = prisma.category.findUnique as unknown as ReturnType<typeof vi.fn>;
const productFind = prisma.product.findUnique as unknown as ReturnType<typeof vi.fn>;
const productCount = prisma.product.count as unknown as ReturnType<typeof vi.fn>;
const cloudinaryCheck = isCloudinaryUrl as unknown as ReturnType<typeof vi.fn>;

const productInput = {
  name: "Demo Bouquet",
  description: "Clearly labelled demo product",
  categoryId: "category-1",
  basePricePaise: 49900,
};

beforeEach(() => {
  vi.clearAllMocks();
  cloudinaryCheck.mockReturnValue(true);
  categoryFind.mockResolvedValue({ id: "category-1", name: "Flowers", slug: "flowers" });
  productFind.mockResolvedValue(null);
  productCount.mockResolvedValue(0);
});

describe("admin catalogue service", () => {
  it("rejects category images outside Cloudinary", async () => {
    cloudinaryCheck.mockReturnValue(false);
    await expect(
      createCategory({ name: "Flowers", imageUrl: "https://example.com/image.jpg" }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("rejects duplicate product slugs", async () => {
    productFind.mockResolvedValue({ id: "other-product" });
    await expect(createProduct(productInput)).rejects.toMatchObject({ status: 409 });
  });

  it("rejects product images outside Cloudinary", async () => {
    cloudinaryCheck.mockReturnValue(false);
    await expect(
      createProduct({
        ...productInput,
        images: ["https://example.com/image.jpg"],
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it("refuses to delete categories that still have products", async () => {
    productCount.mockResolvedValue(2);
    await expect(deleteCategory("category-1")).rejects.toMatchObject({ status: 409 });
  });
});
