import { Prisma, type Product } from "../../../generated/prisma/client";
import { isCloudinaryUrl } from "../../cloudinary";
import { prisma } from "../../db";
import { conflict, notFound, validationError } from "../../http/errors";
import { slugify } from "../../validation";

export type VariantInput = {
  name: string;
  colour?: string;
  size?: string;
  sku?: string;
  priceOverridePaise?: number | null;
  stock?: number;
  isActive?: boolean;
};

export type CreateProductInput = {
  name: string;
  description: string;
  categoryId: string;
  basePricePaise: number;
  compareAtPricePaise?: number | null;
  isHandmade?: boolean;
  isCustomisable?: boolean;
  prepTime?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  isBestseller?: boolean;
  tags?: string[];
  images?: string[];
  variants?: VariantInput[];
};

export type UpdateProductInput = Partial<CreateProductInput> & { slug?: string };

function productInclude() {
  return {
    category: { select: { id: true, name: true, slug: true } },
    images: { orderBy: { sortOrder: "asc" as const } },
    variants: { orderBy: { createdAt: "asc" as const } },
  };
}

function loadProduct(id: string) {
  return prisma.product.findUnique({ where: { id }, include: productInclude() });
}

type LoadedProduct = NonNullable<Awaited<ReturnType<typeof loadProduct>>>;

function serialiseProduct(product: LoadedProduct) {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    categoryId: product.categoryId,
    basePricePaise: product.basePrice,
    compareAtPricePaise: product.compareAtPrice,
    isHandmade: product.isHandmade,
    isCustomisable: product.isCustomisable,
    prepTime: product.prepTime,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isBestseller: product.isBestseller,
    tags: product.tags,
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
      cloudinaryPublicId: image.cloudinaryPublicId,
      sortOrder: image.sortOrder,
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      colour: variant.colour,
      size: variant.size,
      sku: variant.sku,
      priceOverridePaise: variant.priceOverride,
      stock: variant.stock,
      isActive: variant.isActive,
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function serialiseCategory(category: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  _count?: { products: number };
}) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    imageUrl: category.imageUrl,
    isActive: category.isActive,
    sortOrder: category.sortOrder,
    productCount: category._count?.products ?? 0,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

function validateImages(urls: string[]) {
  if (urls.some((url) => !isCloudinaryUrl(url))) {
    throw validationError("Product images must be uploaded to Cloudinary");
  }
}

async function ensureUniqueSlug(slug: string, excludeId?: string) {
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing && existing.id !== excludeId)
    throw conflict("A product with this slug already exists");
  return slug;
}

async function ensureVariantInput(input: Partial<VariantInput>) {
  if (
    input.priceOverridePaise !== undefined &&
    input.priceOverridePaise !== null &&
    input.priceOverridePaise < 0
  ) {
    throw validationError("Variant price cannot be negative");
  }
  if (input.stock !== undefined && (!Number.isInteger(input.stock) || input.stock < 0)) {
    throw validationError("Stock must be a non-negative integer");
  }
}

export async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return categories.map(serialiseCategory);
}

export async function createCategory(input: {
  name: string;
  description?: string;
  imageUrl?: string;
  isActive?: boolean;
  sortOrder?: number;
}) {
  if (input.imageUrl && !isCloudinaryUrl(input.imageUrl)) {
    throw validationError("Category image must be uploaded to Cloudinary");
  }
  const slug = slugify(input.name);
  if (!slug) throw validationError("Category name must include letters or numbers");

  const category = await prisma.category.create({
    data: {
      name: input.name,
      slug,
      description: input.description ?? null,
      imageUrl: input.imageUrl ?? null,
      isActive: input.isActive ?? true,
      sortOrder: input.sortOrder ?? 0,
    },
  });
  return serialiseCategory(category);
}

export async function updateCategory(
  id: string,
  input: Partial<{
    name: string;
    description: string;
    imageUrl: string;
    isActive: boolean;
    sortOrder: number;
  }>,
) {
  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) throw notFound("Category not found");
  if (input.imageUrl && !isCloudinaryUrl(input.imageUrl)) {
    throw validationError("Category image must be uploaded to Cloudinary");
  }

  const slug = input.name ? slugify(input.name) : existing.slug;
  if (!slug) throw validationError("Category name must include letters or numbers");

  const category = await prisma.category.update({
    where: { id },
    data: {
      name: input.name,
      slug,
      description: input.description,
      imageUrl: input.imageUrl,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
    },
  });
  return serialiseCategory(category);
}

export async function deleteCategory(id: string) {
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) throw conflict("Move or delete the products in this category first");
  await prisma.category.delete({ where: { id } });
  return { deleted: true };
}

export async function listProducts(
  page: number,
  limit: number,
  filters: { categoryId?: string; q?: string; isActive?: boolean },
) {
  const where: Prisma.ProductWhereInput = {
    ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
    ...(filters.isActive === undefined ? {} : { isActive: filters.isActive }),
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" } },
            { slug: { contains: filters.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: productInclude(),
    }),
    prisma.product.count({ where }),
  ]);

  return { products: products.map(serialiseProduct), total };
}

export async function getAdminProduct(id: string) {
  const product = await loadProduct(id);
  if (!product) throw notFound("Product not found");
  return serialiseProduct(product);
}

export async function createProduct(input: CreateProductInput) {
  const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
  if (!category) throw validationError("Category not found");

  const slug = await ensureUniqueSlug(slugify(input.name));
  if (!slug) throw validationError("Product name must include letters or numbers");
  const images = input.images ?? [];
  validateImages(images);
  for (const variant of input.variants ?? []) await ensureVariantInput(variant);

  const product = await prisma.product.create({
    data: {
      name: input.name,
      slug,
      description: input.description,
      categoryId: input.categoryId,
      basePrice: input.basePricePaise,
      compareAtPrice: input.compareAtPricePaise ?? null,
      isHandmade: input.isHandmade ?? true,
      isCustomisable: input.isCustomisable ?? false,
      prepTime: input.prepTime ?? null,
      isActive: input.isActive ?? true,
      isFeatured: input.isFeatured ?? false,
      isBestseller: input.isBestseller ?? false,
      tags: input.tags ?? [],
      images: { create: images.map((url, index) => ({ url, sortOrder: index })) },
      variants: {
        create: (input.variants ?? []).map((variant) => ({
          name: variant.name,
          colour: variant.colour ?? null,
          size: variant.size ?? null,
          sku: variant.sku || null,
          priceOverride: variant.priceOverridePaise ?? null,
          stock: variant.stock ?? 0,
          isActive: variant.isActive ?? true,
        })),
      },
    },
    include: productInclude(),
  });

  return serialiseProduct(product);
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw notFound("Product not found");

  if (input.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw validationError("Category not found");
  }

  let slug = existing.slug;
  if (input.slug !== undefined || input.name !== undefined) {
    slug = await ensureUniqueSlug(slugify(input.slug ?? input.name ?? existing.name), id);
    if (!slug) throw validationError("Product slug must include letters or numbers");
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      name: input.name,
      slug,
      description: input.description,
      categoryId: input.categoryId,
      basePrice: input.basePricePaise,
      compareAtPrice: input.compareAtPricePaise,
      isHandmade: input.isHandmade,
      isCustomisable: input.isCustomisable,
      prepTime: input.prepTime,
      isActive: input.isActive,
      isFeatured: input.isFeatured,
      isBestseller: input.isBestseller,
      tags: input.tags,
    },
    include: productInclude(),
  });
  return serialiseProduct(product);
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } });
  return { deleted: true };
}

export async function addProductImage(
  productId: string,
  input: { url: string; alt?: string; sortOrder?: number },
) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw notFound("Product not found");
  validateImages([input.url]);

  const image = await prisma.productImage.create({
    data: {
      productId,
      url: input.url,
      alt: input.alt ?? null,
      sortOrder: input.sortOrder ?? 0,
    },
  });
  return image;
}

export async function updateProductImage(
  productId: string,
  imageId: string,
  input: { alt?: string; sortOrder?: number },
) {
  const image = await prisma.productImage.findFirst({ where: { id: imageId, productId } });
  if (!image) throw notFound("Product image not found");
  return prisma.productImage.update({
    where: { id: imageId },
    data: { alt: input.alt, sortOrder: input.sortOrder },
  });
}

export async function deleteProductImage(productId: string, imageId: string) {
  const result = await prisma.productImage.deleteMany({ where: { id: imageId, productId } });
  if (result.count === 0) throw notFound("Product image not found");
  return { deleted: true };
}

export async function addVariant(productId: string, input: VariantInput) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw notFound("Product not found");
  await ensureVariantInput(input);

  return prisma.productVariant.create({
    data: {
      productId,
      name: input.name,
      colour: input.colour ?? null,
      size: input.size ?? null,
      sku: input.sku || null,
      priceOverride: input.priceOverridePaise ?? null,
      stock: input.stock ?? 0,
      isActive: input.isActive ?? true,
    },
  });
}

export async function updateVariant(
  productId: string,
  variantId: string,
  input: Partial<VariantInput>,
) {
  const variant = await prisma.productVariant.findFirst({ where: { id: variantId, productId } });
  if (!variant) throw notFound("Variant not found");
  await ensureVariantInput(input);

  return prisma.productVariant.update({
    where: { id: variantId },
    data: {
      name: input.name,
      colour: input.colour,
      size: input.size,
      sku: input.sku === undefined ? undefined : input.sku || null,
      priceOverride: input.priceOverridePaise,
      stock: input.stock,
      isActive: input.isActive,
    },
  });
}

export async function deleteVariant(productId: string, variantId: string) {
  const result = await prisma.productVariant.deleteMany({ where: { id: variantId, productId } });
  if (result.count === 0) throw notFound("Variant not found");
  return { deleted: true };
}

export function productEntityName(product: Product): string {
  return product.name;
}
