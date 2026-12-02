"use client";

import { useEffect, useState } from "react";

import { adminFetch } from "@/components/admin/api";
import styles from "@/components/admin/admin.module.css";
import { Button, Card, TextField } from "@/components/ui";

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
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Customers</h1>
      {message && <p className={styles.message}>{message}</p>}
      <form
        className={styles.toolbar}
        onSubmit={(event) => {
          event.preventDefault();
          void load(query);
        }}
      >
        <TextField
          label="Search customers"
          placeholder="Search name or phone"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Button type="submit">Search</Button>
      </form>
      {loading ? (
        <p className={styles.mutedText}>Loading customers...</p>
      ) : customers.length === 0 ? (
        <p className={styles.mutedText}>No customers found.</p>
      ) : (
        <div className={`${styles.grid} ${styles.gridTwo}`}>
          {customers.map((customer) => (
            <Card key={customer.id} className={styles.card}>
              <h3 className={styles.cardTitle}>{customer.name || "Unnamed customer"}</h3>
              <p className={styles.text}>{customer.email || "No email"}</p>
              <p className={styles.text}>{customer.phone || "No phone"}</p>
              <p className={styles.mutedText}>
                Joined {new Date(customer.createdAt).toLocaleDateString()}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
