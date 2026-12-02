"use client";

import { useEffect, useState, type FormEvent } from "react";

import { adminFetch } from "@/components/admin/api";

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
    <main className="mx-auto max-w-5xl p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Categories</h1>
        <button
          className="rounded bg-black px-4 py-2 text-white"
          onClick={() => setForm({ ...emptyForm })}
        >
          New category
        </button>
      </div>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}

      {form && (
        <form onSubmit={handleSubmit} className="mb-6 grid gap-3 rounded border bg-white p-4">
          <h2 className="text-lg font-semibold">{form.id ? "Edit category" : "New category"}</h2>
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
              className="mt-1 w-full rounded border p-2"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
            />
          </label>
          <label>
            Image URL
            <input
              className="mt-1 w-full rounded border p-2"
              placeholder="https://res.cloudinary.com/..."
              value={form.imageUrl}
              onChange={(event) => update("imageUrl", event.target.value)}
            />
          </label>
          <div className="grid gap-3 md:grid-cols-2">
            <label>
              Sort order
              <input
                type="number"
                min="0"
                className="mt-1 w-full rounded border p-2"
                value={form.sortOrder}
                onChange={(event) => update("sortOrder", event.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 self-end">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => update("isActive", event.target.checked)}
              />
              Active
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="rounded bg-black px-4 py-2 text-white">
              {form.id ? "Save changes" : "Create category"}
            </button>
            <button type="button" className="rounded border px-4 py-2" onClick={() => setForm(null)}>
              Close
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading categories...</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {categories.map((category) => (
            <article key={category.id} className="rounded border bg-white p-4">
              <h3 className="font-semibold">{category.name}</h3>
              <p className="text-sm text-gray-600">{category.description || "No description"}</p>
              <p className="mt-2 text-sm">
                {category.productCount} products · sort {category.sortOrder} ·{" "}
                {category.isActive ? "Active" : "Hidden"}
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  className="rounded border px-3 py-1 text-sm"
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
                </button>
                <button
                  className="rounded border px-3 py-1 text-sm text-red-600"
                  onClick={() => void handleDelete(category)}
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
