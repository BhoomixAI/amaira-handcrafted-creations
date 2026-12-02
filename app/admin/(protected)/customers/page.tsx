"use client";

import { useEffect, useState } from "react";

import { adminFetch } from "@/components/admin/api";

type Customer = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  createdAt: string;
  orderCount?: number;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function load(search = "") {
    try {
      const result = await adminFetch<{ data: Customer[] }>(
        `/api/admin/customers?limit=100${search ? `&q=${encodeURIComponent(search)}` : ""}`,
      );
      setCustomers(result.data);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not load customers");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void load();
    });
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">Customers</h1>
      {message && <p className="mb-4 rounded bg-yellow-50 p-2 text-sm">{message}</p>}
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load(query);
        }}
      >
        <input
          className="w-full rounded border p-2"
          placeholder="Search name or phone"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button className="rounded bg-black px-4 py-2 text-white" type="submit">
          Search
        </button>
      </form>
      {loading ? (
        <p>Loading customers...</p>
      ) : customers.length === 0 ? (
        <p>No customers found.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {customers.map((customer) => (
            <article key={customer.id} className="rounded border bg-white p-4">
              <h3 className="font-semibold">{customer.name || "Unnamed customer"}</h3>
              <p className="text-sm">{customer.email || "No email"}</p>
              <p className="text-sm">{customer.phone || "No phone"}</p>
              <p className="mt-2 text-sm text-gray-600">
                Joined {new Date(customer.createdAt).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
