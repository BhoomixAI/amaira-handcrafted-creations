"use client";

import { useEffect, useState, type FormEvent } from "react";

import styles from "@/components/admin/admin.module.css";
import { adminFetch, paiseToRupees, rupeesToPaise } from "@/components/admin/api";
import {
  Badge,
  Button,
  Card,
  PriceTag,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/ui";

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
              priceOverridePaise: variant.priceRupees ? rupeesToPaise(variant.priceRupees) : null,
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
            current ? { ...current, images: found.images.map((image) => image.url) } : current,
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
          update(
            "images",
            found.images.map((item) => item.url),
          );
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
    <main className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Products</h1>
        <Button onClick={startCreate}>New product</Button>
      </div>
      {message && <p className={styles.message}>{message}</p>}
      {loading && <p className={styles.text}>Loading products...</p>}

      {form && (
        <form onSubmit={handleSave} className={`${styles.panel} ${styles.fields}`}>
          <h2 className={styles.panelTitle}>{form.id ? "Edit product" : "New product"}</h2>
          <TextField
            label="Name"
            required
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
          />
          <TextAreaField
            label="Description"
            required
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
          />
          <SelectField
            label="Category"
            required
            value={form.categoryId}
            onChange={(event) => update("categoryId", event.target.value)}
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectField>
          <div className={`${styles.grid} ${styles.gridTwo}`}>
            <TextField
              label="Base price (₹)"
              required
              type="number"
              min="0"
              step="0.01"
              value={form.basePriceRupees}
              onChange={(event) => update("basePriceRupees", event.target.value)}
            />
            <TextField
              label="Compare at price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={form.compareAtRupees}
              onChange={(event) => update("compareAtRupees", event.target.value)}
            />
          </div>
          <div className={`${styles.grid} ${styles.gridTwo}`}>
            <TextField
              label="Prep time"
              value={form.prepTime}
              onChange={(event) => update("prepTime", event.target.value)}
            />
            <TextField
              label="Tags (comma separated)"
              value={form.tags}
              onChange={(event) => update("tags", event.target.value)}
            />
          </div>
          <div className={styles.checks}>
            {(
              [
                ["isActive", "Active"],
                ["isFeatured", "Featured"],
                ["isBestseller", "Bestseller"],
                ["isHandmade", "Handmade"],
                ["isCustomisable", "Customisable"],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(event) => update(key, event.target.checked)}
                />
                {label}
              </label>
            ))}
          </div>

          <div className={styles.panel}>
            <div className={styles.rows}>
              <p className={styles.text}>Images</p>
              <div className={styles.imageGrid}>
                {form.images.map((url) => (
                  <div key={url} className={styles.imageWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin preview for user-uploaded remote image */}
                    <img src={url} alt="" className={styles.thumb} />
                    <button
                      type="button"
                      className={styles.imageRemove}
                      onClick={() => void handleDeleteImage(url)}
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
              <div className={styles.row}>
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
                {uploading && <span className={styles.smallText}>Uploading...</span>}
              </div>
            </div>
          </div>

          {!form.id && (
            <div className={styles.panel}>
              <div className={styles.rows}>
                <p className={styles.text}>Variants (optional)</p>
                {draftVariants.map((variant, index) => (
                  <div key={index} className={`${styles.grid} ${styles.gridFour}`}>
                    <input
                      placeholder="Name"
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
                      value={variant.priceRupees}
                      onChange={(event) => {
                        const next = [...draftVariants];
                        next[index] = { ...variant, priceRupees: event.target.value };
                        update("variants", next);
                      }}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() =>
                        update(
                          "variants",
                          draftVariants.filter((_, itemIndex) => itemIndex !== index),
                        )
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ))}
                <div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => update("variants", [...draftVariants, { ...emptyVariant }])}
                  >
                    Add variant
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className={styles.actions}>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : form.id ? "Save changes" : "Create product"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setForm(null);
                setEditing(null);
              }}
            >
              Close
            </Button>
          </div>
        </form>
      )}

      {editing && (
        <section className={styles.panel}>
          <div className={styles.rows}>
            <h2 className={styles.panelTitle}>Variants for {editing.name}</h2>
            {editing.variants.length === 0 && <p className={styles.text}>No variants yet.</p>}
            {editing.variants.map((variant) => (
              <div key={variant.id} className={`${styles.grid} ${styles.gridFour}`}>
                <input
                  value={variant.name}
                  onChange={(event) =>
                    changeEditingVariant({ ...variant, name: event.target.value })
                  }
                />
                <input
                  type="number"
                  min="0"
                  value={variant.stock}
                  onChange={(event) =>
                    changeEditingVariant({ ...variant, stock: Number(event.target.value) })
                  }
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Override ₹"
                  value={
                    variant.priceOverridePaise === null ? "" : variant.priceOverridePaise / 100
                  }
                  onChange={(event) =>
                    changeEditingVariant({
                      ...variant,
                      priceOverridePaise: event.target.value
                        ? rupeesToPaise(event.target.value)
                        : null,
                    })
                  }
                />
                <label className={styles.row}>
                  <input
                    type="checkbox"
                    checked={variant.isActive}
                    onChange={(event) =>
                      changeEditingVariant({ ...variant, isActive: event.target.checked })
                    }
                  />
                  Active
                </label>
                <Button type="button" size="sm" onClick={() => void handleSaveVariant(variant)}>
                  Save
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => void handleDeleteVariant(variant)}
                >
                  Delete
                </Button>
              </div>
            ))}
            <div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  const name = window.prompt("Variant name");
                  if (!name) return;
                  void handleAddVariantToExisting({ ...emptyVariant, name });
                }}
              >
                Add variant
              </Button>
            </div>
          </div>
        </section>
      )}

      {!loading && (
        <div className={`${styles.grid} ${styles.gridThree}`}>
          {products.map((product) => (
            <Card key={product.id} className={styles.card}>
              {product.images[0] && (
                /* eslint-disable-next-line @next/next/no-img-element -- admin preview for user-uploaded remote image */
                <img src={product.images[0].url} alt="" className={styles.thumbLarge} />
              )}
              <h3 className={styles.cardTitle}>{product.name}</h3>
              <p className={styles.mutedText}>{product.category.name}</p>
              <PriceTag paise={product.basePricePaise} />
              <p className={styles.text}>
                {product.variants.length} variants ·{" "}
                <Badge tone={product.isActive ? "green" : "default"}>
                  {product.isActive ? "Active" : "Hidden"}
                </Badge>
              </p>
              <div className={styles.actions}>
                <Button variant="secondary" size="sm" onClick={() => startEdit(product)}>
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => void handleDelete(product)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
