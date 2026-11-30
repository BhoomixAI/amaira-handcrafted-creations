"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { PublicUser } from "@/lib/types";
import { Button, ButtonLink, Card, TextField } from "@/components/ui";
import { useAuth } from "@/components/providers/auth";
import { useCart } from "@/components/providers/cart";
import { useToast } from "@/components/providers/toast";
import { useWishlist } from "@/components/providers/wishlist";
import styles from "./auth.module.css";

type Step = "phone" | "code";

export function SignInView() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, refresh } = useAuth();
  const { items, refresh: refreshWishlist } = useWishlist();
  const { refresh: refreshCart } = useCart();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextParam = params.get("next");
  const redirectTo =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/account";

  async function sendCode(event?: React.FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post("/api/auth/otp/send", { phone });
      setStep("code");
      setCode("");
      toast("Code sent. Check your SMS.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.post<{ user: PublicUser }>("/api/auth/otp/verify", {
        phone,
        code,
        wishlistProductIds: items.map((item) => item.productId),
      });
      await refresh();
      await Promise.all([refreshCart(), refreshWishlist()]);
      toast("Signed in");
      router.replace(redirectTo);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div className={styles.wrap}>
        <Card className={styles.card}>
          <h1 className={styles.title}>You&apos;re signed in</h1>
          <p className={styles.lead}>
            {user.name ?? user.phone ?? user.email ?? "Welcome back"} — your cart and wishlist are
            saved to this account.
          </p>
          <ButtonLink href="/account" block>
            Go to my account
          </ButtonLink>
          <ButtonLink href="/shop" variant="secondary" block>
            Continue shopping
          </ButtonLink>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.wrap}>
      <Card className={styles.card}>
        <span className={styles.step}>{step === "phone" ? "Step 1 of 2" : "Step 2 of 2"}</span>
        <h1 className={styles.title}>Sign in or create an account</h1>
        <p className={styles.lead}>
          Save addresses, keep your wishlist on every device and follow your orders. Accounts are
          optional: guest checkout always works.
        </p>

        {step === "phone" ? (
          <form onSubmit={sendCode} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <TextField
              label="Phone number"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="10-digit mobile number"
              hint="We'll send a six-digit one-time code."
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              required
            />
            {error ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" block loading={busy}>
              Send code
            </Button>
          </form>
        ) : (
          <form onSubmit={verify} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <p className={styles.info}>
              We sent a code to <strong>{phone}</strong>. It expires in 5 minutes.
            </p>
            <TextField
              label="6-digit code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
              required
            />
            {error ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" block loading={busy} disabled={code.length !== 6}>
              Verify and sign in
            </Button>
            <div className="row-wrap" style={{ justifyContent: "space-between" }}>
              <Button
                type="button"
                variant="quiet"
                size="sm"
                onClick={() => {
                  setStep("phone");
                  setError(null);
                }}
              >
                ← Change number
              </Button>
              <Button
                type="button"
                variant="quiet"
                size="sm"
                loading={busy}
                onClick={() => void sendCode()}
              >
                Resend code
              </Button>
            </div>
          </form>
        )}

        {process.env.NODE_ENV !== "production" ? (
          <p className={styles.devHint}>
            Local development: the SMS provider prints the code in the server console.
          </p>
        ) : null}
      </Card>
    </div>
  );
}
