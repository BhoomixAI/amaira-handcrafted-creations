"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { Button, ButtonLink, Card, TextField } from "@/components/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json().catch(() => null)) as
        | { user?: unknown; error?: { code?: string; message?: string } }
        | null;

      if (response.ok && result?.user) {
        router.push("/admin/analytics");
        return;
      }

      const message =
        result?.error?.message ||
        (response.status === 429 ? "Too many attempts, try again later" : "Login failed");
      setError(message);
    } catch {
      setError("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <Card className={styles.loginCard}>
        <h1 className={styles.loginTitle}>Admin login</h1>
        {error && <p className={styles.errorText}>{error}</p>}
        <form onSubmit={handleSubmit} className={styles.fields}>
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@amaira-handcraft.com"
            required
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <Button type="submit" block loading={loading}>
            Sign in
          </Button>
        </form>
        <p className={styles.smallText}>
          New to the site?{" "}
          <ButtonLink href="/" variant="quiet" size="sm">
            Continue as customer
          </ButtonLink>
        </p>
      </Card>
    </div>
  );
}
