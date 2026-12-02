"use client";

import { useEffect, useState, type FormEvent } from "react";

import { adminFetch, paiseToRupees, rupeesToPaise } from "@/components/admin/api";

type Category = { id: string; name: string };

type ProductImage = { id: string; url: string; alt: string | null; sortOrder: number };

type ProductVariant = {
  id: string;
  name: string;
  colour: string | null;
  size: string | null;
  sku: string | null;
  priceOverridePaise: number | null;
  stock: number;
  isActive: boolean;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  basePricePaise: number;
  compareAtPricePaise: number | null;
  isHandmade: boolean;
  isCustomisable: boolean;
  prepTime: string | null;
  isActive: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  tags: string[];
  images: ProductImage[];
  variants: ProductVariant[];
};

type DraftVariant = {
  name: string;
  colour: string;
  size: string;
  sku: string;
  priceRupees: string;
  stock: string;
  isActive: boolean;
};

type ProductForm = {
  id?: string;
  name: string;
  description: string;
  categoryId: string;
  basePriceRupees: string;
  compareAtRupees: string;
  prepTime: string;
  tags: string;
  isActive: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isHandmade: boolean;
  isCustomisable: boolean;
  images: string[];
  variants: DraftVariant[];
};

const emptyForm: ProductForm = {
  name: "",
  description: "",
  categoryId: "",
  basePriceRupees: "",
  compareAtRupees: "",
  prepTime: "",
  tags: "",
  isActive: true,
  isFeatured: false,
  isBestseller: false,
  isHandmade: true,
  isCustomisable: false,
  images: [],
  variants: [],
};

const emptyVariant: DraftVariant = {
  name: "",
  colour: "",
  size: "",
  sku: "",
  priceRupees: "",
  stock: "0",
  isActive: true,
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductForm | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const [productResult, categoryResult] = await Promise.all([
        adminFetch<{ data: Product[] }>("/api/admin/products?limit=100"),
        adminFetch<{ categories: Category[] }>("/api/admin/categories"),
      ]);
      setProducts(productResult.data);
      setCategories(categoryResult.categories);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  function startCreate() {
    setEditing(null);
    setForm({ ...emptyForm, images: [], variants: [] });
    setMessage("");
  }

  function startEdit(product: Product) {
    setEditing(product);
    setForm({
      id: product.id,
      name: product.name,
      description: product.description,
      categoryId: product.categoryId,
      basePriceRupees: paiseToRupees(product.basePricePaise),
      compareAtRupees: paiseToRupees(product.compareAtPricePaise),
      prepTime: product.prepTime ?? "",
      tags: product.tags.join(", "),
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      isBestseller: product.isBestseller,
      isHandmade: product.isHandmade,
      isCustomisable: product.isCustomisable,
      images: product.images.map((image) => image.url),
      variants: [],
    });
    setMessage("");
  }

  function update<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    if (!form.categoryId) {
      setMessage("Choose a category first.");
      return;
    }

    setSaving(true);
    setMessage("");
    try {
      const payload = {
        name: form.name,
        description: form.description,
        categoryId: form.categoryId,
        basePricePaise: rupeesToPaise(form.basePriceRupees),
        compareAtPricePaise: form.compareAtRupees ? rupeesToPaise(form.compareAtRupees) : null,
        prepTime: form.prepTime || undefined,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        isActive: form.isActive,
        isFeatured: form.isFeatured,
        isBestseller: form.isBestseller,
        isHandmade: form.isHandmade,
        isCustomisable: form.isCustomisable,
      };

      if (form.id) {
        await adminFetch(`/api/admin/products/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Product updated.");
      } else {
        await adminFetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            images: form.images,
            variants: form.variants.map((variant) => ({
              name: variant.name,
              colour: variant.colour || undefined,
              size: variant.size || undefined,
              sku: variant.sku || undefined,
              priceOverridePaise: variant.priceRupees
                ? rupeesToPaise(variant.priceRupees)
                : null,
              stock: Number(variant.stock) || 0,
              isActive: variant.isActive,
            })),
          }),
        });
        setMessage("Product created.");
      }

      await load();
      if (form.id) {
        const refreshed = await adminFetch<{ data: Product[] }>("/api/admin/products?limit=100");
        const found = refreshed.data.find((product) => product.id === form.id);
        if (found) setEditing(found);
        setProducts(refreshed.data);
      } else {
        setForm(null);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await adminFetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
      if (editing?.id === product.id) {
        setEditing(null);
        setForm(null);
      }
      setMessage("Product deleted.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  async function handleUpload(file: File) {
    if (!form) return;
    setUploading(true);
    setMessage("");
    try {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const format = extension === "png" || extension === "webp" ? extension : "jpg";
      const signature = await adminFetch<{
        apiKey: string;
        timestamp: number;
        signature: string;
        publicId: string;
        folder: string;
        uploadUrl: string;
        format: string;
      }>("/api/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: "products", format, size: file.size }),
      });

      const body = new FormData();
      body.append("file", file);
      body.append("api_key", signature.apiKey);
      body.append("timestamp", String(signature.timestamp));
      body.append("signature", signature.signature);
      body.append("public_id", signature.publicId);
      body.append("folder", signature.folder);
      body.append("format", signature.format);

      const uploadResponse = await fetch(signature.uploadUrl, { method: "POST", body });
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok) throw new Error(uploaded?.error?.message ?? "Upload failed");

      const url = String(uploaded.secure_url);
      if (form.id) {
        await adminFetch(`/api/admin/products/${form.id}/images`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url, sortOrder: form.images.length }),
        });
        await load();
        const refreshed = await adminFetch<{ data: Product[] }>("/api/admin/products?limit=100");
        const found = refreshed.data.find((product) => product.id === form.id);
        if (found) {
          setEditing(found);
          setForm((current) =>
            current
              ? { ...current, images: found.images.map((image) => image.url) }
              : current,
          );
        }
      } else {
        setForm((current) =>
          current ? { ...current, images: [...current.images, url] } : current,
        );
      }
      setMessage("Image uploaded.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteImage(url: string) {
    if (!form) return;
    const image = editing?.images.find((item) => item.url === url);
    if (form.id && image) {
      try {
        await adminFetch(`/api/admin/products/${form.id}/images/${image.id}`, {
          method: "DELETE",
        });
        await load();
        const refreshed = await adminFetch<{ data: Product[] }>("/api/admin/products?limit=100");
        const found = refreshed.data.find((product) => product.id === form.id);
        if (found) {
          setEditing(found);
          update("images", found.images.map((item) => item.url));
        }
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Delete image failed");
      }
      return;
    }
    update(
      "images",
      form.images.filter((item) => item !== url),
    );
  }

  async function handleAddVariantToExisting(variant: DraftVariant) {
    if (!editing) return;
    try {
      await adminFetch(`/api/admin/products/${editing.id}/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: variant.name,
          colour: variant.colour || undefined,
          size: variant.size || undefined,
          sku: variant.sku || undefined,
          priceOverridePaise: variant.priceRupees ? rupeesToPaise(variant.priceRupees) : null,
          stock: Number(variant.stock) || 0,
          isActive: variant.isActive,
        }),
      });
      setMessage("Variant added.");
      await load();
      const refreshed = await adminFetch<{ data: Product[] }>("/api/admin/products?limit=100");
      const found = refreshed.data.find((product) => product.id === editing.id);
      if (found) setEditing(found);
      setForm((current) => (current ? { ...current, variants: [] } : current));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add variant");
    }
  }

  async function handleSaveVariant(variant: ProductVariant) {
    if (!editing) return;
    try {
      await adminFetch(`/api/admin/products/${editing.id}/variants/${variant.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: variant.name,
          colour: variant.colour ?? undefined,
          size: variant.size ?? undefined,
          sku: variant.sku ?? undefined,
          priceOverridePaise: variant.priceOverridePaise,
          stock: variant.stock,
          isActive: variant.isActive,
        }),
      });
      setMessage("Variant saved.");
      await load();
      const refreshed = await adminFetch<{ data: Product[] }>("/api/admin/products?limit=100");
      const found = refreshed.data.find((product) => product.id === editing.id);
      if (found) setEditing(found);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save variant");
    }
  }

  async function handleDeleteVariant(variant: ProductVariant) {
    if (!editing) return;
    try {
      await adminFetch(`/api/admin/products/${editing.id}/variants/${variant.id}`, {
        method: "DELETE",
      });
      setMessage("Variant deleted.");
      await load();
      const refreshed = await adminFetch<{ data: Product[] }>("/api/admin/products?limit=100");
      const found = refreshed.data.find((product) => product.id === editing.id);
      if (found) setEditing(found);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not delete variant");
    }
  }

  function changeEditingVariant(variant: ProductVariant) {
    setEditing((current) =>
      current
        ? {
            ...current,
            variants: current.variants.map((item) => (item.id === variant.id ? variant : item)),
          }
        : current,
    );
  }

  const draftVariants = form?.variants ?? [];

  return (
    <main className="mx-auto max-w-6xl p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <button className="rounded bg-black px-4 py-2 text-white" onClick={startCreate}>
          New product
        </button>
      </div>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}
      {loading && <p>Loading products...</p>}

      {form && (
        <form onSubmit={handleSave} className="mb-8 grid gap-3 rounded border bg-white p-4">
          <h2 className="text-lg font-semibold">{form.id ? "Edit product" : "New product"}</h2>
          <label>
            Name
            <input
              required
              className="mt-1 w-full rounded border p-2"
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
            />
          </label>
          <label>
            Description
            <textarea
              required
              className="mt-1 w-full rounded border p-2"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </label>
          <label>
            Category
            <select
              required
              className="mt-1 w-full rounded border p-2"
              value={form.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}
            >
              <option value="">Select category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Base price (₹)
              <input
                required
                type="number"
                min="0"
                step="0.01"
                className="mt-1 w-full rounded border p-2"
                value={form.basePriceRupees}
                onChange={(event) => update("basePriceRupees", event.target.value)}
              />
            </label>
            <label>
              Compare at price (₹)
              <input
                type="number"
                min="0"
                step="0.01"
                className="mt-1 w-full rounded border p-2"
                value={form.compareAtRupees}
                onChange={(event) => update("compareAtRupees", event.target.value)}
              />
            </label>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Prep time
              <input
                className="mt-1 w-full rounded border p-2"
                value={form.prepTime}
                onChange={(event) => update("prepTime", event.target.value)}
              />
            </label>
            <label>
              Tags (comma separated)
              <input
                className="mt-1 w-full rounded border p-2"
                value={form.tags}
                onChange={(event) => update("tags", event.target.value)}
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {(
              [
                ["isActive", "Active"],
                ["isFeatured", "Featured"],
                ["isBestseller", "Bestseller"],
                ["isHandmade", "Handmade"],
                ["isCustomisable", "Customisable"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(event) => update(key, event.target.checked)}
                />
                {label}
              </label>
            ))}
          </div>

          <div className="rounded border p-3">
            <p className="mb-2 font-medium">Images</p>
            <div className="mb-2 flex flex-wrap gap-2">
              {form.images.map((url) => (
                <div key={url} className="relative">
                  <img src={url} alt="" className="h-20 w-20 rounded object-cover" />
                  <button
                    type="button"
                    className="absolute right-0 top-0 rounded bg-white px-1 text-xs"
                    onClick={() => void handleDeleteImage(url)}
                  >
                    x
                  </button>
                </div>
              ))}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleUpload(file);
                event.target.value = "";
              }}
            />
            {uploading && <span className="ml-2 text-sm">Uploading...</span>}
          </div>

          {!form.id && (
            <div className="rounded border p-3">
              <p className="mb-2 font-medium">Variants (optional)</p>
              {draftVariants.map((variant, index) => (
                <div key={index} className="mb-2 grid gap-2 md:grid-cols-4">
                  <input
                    placeholder="Name"
                    className="rounded border p-2"
                    value={variant.name}
                    onChange={(event) => {
                      const next = [...draftVariants];
                      next[index] = { ...variant, name: event.target.value };
                      update("variants", next);
                    }}
                  />
                  <input
                    placeholder="Stock"
                    type="number"
                    min="0"
                    className="rounded border p-2"
                    value={variant.stock}
                    onChange={(event) => {
                      const next = [...draftVariants];
                      next[index] = { ...variant, stock: event.target.value };
                      update("variants", next);
                    }}
                  />
                  <input
                    placeholder="Price override ₹"
                    type="number"
                    min="0"
                    className="rounded border p-2"
                    value={variant.priceRupees}
                    onChange={(event) => {
                      const next = [...draftVariants];
                      next[index] = { ...variant, priceRupees: event.target.value };
                      update("variants", next);
                    }}
                  />
                  <button
                    type="button"
                    className="rounded border px-2"
                    onClick={() =>
                      update(
                        "variants",
                        draftVariants.filter((_, itemIndex) => itemIndex !== index),
                      )
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="rounded border px-3 py-1 text-sm"
                onClick={() => update("variants", [...draftVariants, { ...emptyVariant }])}
              >
                Add variant
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="rounded bg-black px-4 py-2 text-white">
              {saving ? "Saving..." : form.id ? "Save changes" : "Create product"}
            </button>
            <button
              type="button"
              className="rounded border px-4 py-2"
              onClick={() => {
                setForm(null);
                setEditing(null);
              }}
            >
              Close
            </button>
          </div>
        </form>
      )}

      {editing && (
        <section className="mb-8 rounded border bg-white p-4">
          <h2 className="mb-3 text-lg font-semibold">Variants for {editing.name}</h2>
          {editing.variants.length === 0 && <p className="mb-3 text-sm">No variants yet.</p>}
          {editing.variants.map((variant) => (
            <div key={variant.id} className="mb-2 grid gap-2 md:grid-cols-6">
              <input
                className="rounded border p-2"
                value={variant.name}
                onChange={(event) => changeEditingVariant({ ...variant, name: event.target.value })}
              />
              <input
                className="rounded border p-2"
                type="number"
                min="0"
                value={variant.stock}
                onChange={(event) =>
                  changeEditingVariant({ ...variant, stock: Number(event.target.value) })
                }
              />
              <input
                className="rounded border p-2"
                type="number"
                min="0"
                placeholder="Override ₹"
                value={variant.priceOverridePaise === null ? "" : variant.priceOverridePaise / 100}
                onChange={(event) =>
                  changeEditingVariant({
                    ...variant,
                    priceOverridePaise: event.target.value ? rupeesToPaise(event.target.value) : null,
                  })
                }
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={variant.isActive}
                  onChange={(event) =>
                    changeEditingVariant({ ...variant, isActive: event.target.checked })
                  }
                />
                Active
              </label>
              <button
                type="button"
                className="rounded bg-black px-2 py-1 text-sm text-white"
                onClick={() => void handleSaveVariant(variant)}
              >
                Save
              </button>
              <button
                type="button"
                className="rounded border px-2 py-1 text-sm"
                onClick={() => void handleDeleteVariant(variant)}
              >
                Delete
              </button>
            </div>
          ))}
          <button
            type="button"
            className="mt-2 rounded border px-3 py-1 text-sm"
            onClick={() => {
              const name = window.prompt("Variant name");
              if (!name) return;
              void handleAddVariantToExisting({ ...emptyVariant, name });
            }}
          >
            Add variant
          </button>
        </section>
      )}

      {!loading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <article key={product.id} className="rounded border bg-white p-4">
              {product.images[0] && (
                <img
                  src={product.images[0].url}
                  alt=""
                  className="mb-3 h-40 w-full rounded object-cover"
                />
              )}
              <h3 className="font-semibold">{product.name}</h3>
              <p className="text-sm text-gray-600">{product.category.name}</p>
              <p className="mt-1">₹{paiseToRupees(product.basePricePaise)}</p>
              <p className="text-sm">
                {product.variants.length} variants · {product.isActive ? "Active" : "Hidden"}
              </p>
              <div className="mt-3 flex gap-2">
                <button className="rounded border px-3 py-1 text-sm" onClick={() => startEdit(product)}>
                  Edit
                </button>
                <button
                  className="rounded border px-3 py-1 text-sm text-red-600"
                  onClick={() => void handleDelete(product)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
