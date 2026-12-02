"use client";

import { useEffect, useState, type FormEvent } from "react";

import { adminFetch } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Badge, Button, Card, TextAreaField, TextField } from "@/components/ui";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  productCount: number;
};

type CategoryForm = {
  id?: string;
  name: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: string;
};

const emptyForm: CategoryForm = {
  name: "",
  description: "",
  imageUrl: "",
  isActive: true,
  sortOrder: "0",
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const result = await adminFetch<{ categories: Category[] }>("/api/admin/categories");
      setCategories(result.categories);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load categories");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form) return;
    setMessage("");
    try {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        imageUrl: form.imageUrl || undefined,
        isActive: form.isActive,
        sortOrder: Number(form.sortOrder) || 0,
      };

      if (form.id) {
        await adminFetch(`/api/admin/categories/${form.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Category updated.");
      } else {
        await adminFetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        setMessage("Category created.");
      }
      setForm(null);
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed");
    }
  }

  async function handleDelete(category: Category) {
    if (!window.confirm(`Delete ${category.name}?`)) return;
    try {
      await adminFetch(`/api/admin/categories/${category.id}`, { method: "DELETE" });
      setMessage("Category deleted.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Delete failed");
    }
  }

  function update<K extends keyof CategoryForm>(key: K, value: CategoryForm[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Categories</h1>
        <Button onClick={() => setForm({ ...emptyForm })}>New category</Button>
      </div>
      {message && <p className={styles.message}>{message}</p>}

      {form && (
        <form onSubmit={handleSubmit} className={styles.panel}>
          <h2 className={styles.panelTitle}>{form.id ? "Edit category" : "New category"}</h2>
          <div className={styles.fields}>
            <TextField
              label="Name"
              required
              value={form.name}
              onChange={(event) => update("name", event.target.value)}
            />
            <TextAreaField
              label="Description"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
            <TextField
              label="Image URL"
              placeholder="https://res.cloudinary.com/..."
              value={form.imageUrl}
              onChange={(event) => update("imageUrl", event.target.value)}
            />
            <div className={`${styles.grid} ${styles.gridTwo}`}>
              <TextField
                label="Sort order"
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
              />
              <div className={styles.checks}>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) => update("isActive", event.target.checked)}
                  />
                  Active
                </label>
              </div>
            </div>
            <div className={styles.actions}>
              <Button type="submit">{form.id ? "Save changes" : "Create category"}</Button>
              <Button type="button" variant="quiet" onClick={() => setForm(null)}>
                Close
              </Button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <p className={styles.mutedText}>Loading categories...</p>
      ) : (
        <div className={`${styles.grid} ${styles.gridTwo}`}>
          {categories.map((category) => (
            <Card key={category.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{category.name}</h3>
              <p className={styles.mutedText}>{category.description || "No description"}</p>
              <p className={styles.smallText}>
                {category.productCount} products · sort {category.sortOrder} ·{" "}
                <Badge tone={category.isActive ? "green" : "rose"}>
                  {category.isActive ? "Active" : "Hidden"}
                </Badge>
              </p>
              <div className={styles.actions}>
                <Button
                  variant="quiet"
                  size="sm"
                  onClick={() =>
                    setForm({
                      id: category.id,
                      name: category.name,
                      description: category.description ?? "",
                      imageUrl: category.imageUrl ?? "",
                      isActive: category.isActive,
                      sortOrder: String(category.sortOrder),
                    })
                  }
                >
                  Edit
                </Button>
                <Button variant="danger" size="sm" onClick={() => void handleDelete(category)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
