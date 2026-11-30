"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, buildQuery, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { OrderListResponse, PublicUser } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { Button, ButtonLink, Card, Skeleton, TextField } from "@/components/ui";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import { OrderStatusBadge } from "@/components/orders/order-parts";
import { AddressBook } from "@/components/account/address-book";
import styles from "./account.module.css";

const ORDERS_PER_PAGE = 8;

export function AccountView() {
  const router = useRouter();
  const { user, ready, signOut } = useAuth();

  if (!ready) {
    return (
      <div className={`container ${styles.page}`} aria-busy="true">
        <Skeleton width="260px" height={36} />
        <div className={styles.grid}>
          <div className={styles.side}>
            <Skeleton height={260} radius={20} />
          </div>
          <div className={styles.main}>
            <Skeleton height={220} radius={20} />
            <Skeleton height={240} radius={20} />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={`container ${styles.page}`}>
        <Card className={styles.panel}>
          <h1 className={styles.panelTitle}>Sign in to see your account</h1>
          <p className={styles.muted}>
            Your orders, saved addresses and wishlist live here once you sign in.
          </p>
          <div>
            <ButtonLink href="/signin?next=/account">Sign in with your phone</ButtonLink>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      <div>
        <h1 className="page-title">My account</h1>
        <p className="muted" style={{ marginTop: 6 }}>
          Namaste{user.name ? `, ${user.name.split(" ")[0]}` : ""}! Here are your orders and
          details.
        </p>
      </div>

      <div className={styles.grid}>
        <div className={styles.side}>
          <ProfileCard key={user.id} profile={user} />
          <Card className={styles.panel}>
            <h2 className={styles.panelTitle}>Quick links</h2>
            <div className={styles.formActions}>
              <ButtonLink href="/wishlist" size="sm" variant="secondary">
                My wishlist
              </ButtonLink>
              <ButtonLink href="/track" size="sm" variant="secondary">
                Track an order
              </ButtonLink>
              <ButtonLink href="/shop" size="sm" variant="secondary">
                Continue shopping
              </ButtonLink>
            </div>
            <Button
              type="button"
              variant="quiet"
              onClick={async () => {
                await signOut();
                router.replace("/");
              }}
            >
              Sign out
            </Button>
          </Card>
        </div>

        <div className={styles.main}>
          <OrdersList />
          <AddressBook />
        </div>
      </div>
    </div>
  );
}

function ProfileCard({ profile }: { profile: PublicUser }) {
  const { refresh } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(profile.name ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.patch<{ profile: PublicUser }>("/api/me/profile", {
        name: name.trim(),
        email: email.trim(),
      });
      await refresh();
      toast("Profile updated");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card className={styles.panel}>
      <h2 className={styles.panelTitle}>Your details</h2>
      <form className={styles.form} onSubmit={save}>
        <TextField
          label="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          autoComplete="name"
          required
        />
        <TextField
          label="Email (optional)"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
        />
        <TextField
          label="Phone"
          value={profile.phone ?? ""}
          readOnly
          hint="Your phone is your sign-in. Contact us if you need to change it."
        />
        {error ? (
          <p className="field-error" role="alert">
            {error}
          </p>
        ) : null}
        <div>
          <Button type="submit" loading={busy}>
            Save details
          </Button>
        </div>
      </form>
    </Card>
  );
}

function OrdersList() {
  const [page, setPage] = useState(1);
  const orders = useApi<OrderListResponse>(
    `/api/me/orders${buildQuery({ page, limit: ORDERS_PER_PAGE })}`,
  );
  const meta = orders.data?.meta;

  return (
    <Card className={styles.panel}>
      <div className={styles.rowBetween}>
        <h2 className={styles.panelTitle}>Your orders</h2>
        {meta ? (
          <span className={styles.pageInfo}>
            {meta.total} order{meta.total === 1 ? "" : "s"}
          </span>
        ) : null}
      </div>

      {orders.loading ? (
        <div className={styles.orderList} aria-busy="true">
          <Skeleton height={82} radius={16} />
          <Skeleton height={82} radius={16} />
          <Skeleton height={82} radius={16} />
        </div>
      ) : orders.error ? (
        <p className={styles.emptyNote}>{orders.error}</p>
      ) : (orders.data?.data.length ?? 0) === 0 ? (
        <div>
          <p className={styles.emptyNote}>You haven&apos;t placed an order yet.</p>
          <div style={{ marginTop: 12 }}>
            <ButtonLink href="/shop" size="sm">
              Find something lovely
            </ButtonLink>
          </div>
        </div>
      ) : (
        <div className={styles.orderList}>
          {orders.data?.data.map((order) => (
            <div key={order.id} className={styles.orderRow}>
              <div className={styles.orderInfo}>
                <div className={styles.orderNumber}>{order.orderNumber}</div>
                <div className={styles.orderMeta}>
                  {formatDate(order.placedAt)} · {order.items.length} item
                  {order.items.length === 1 ? "" : "s"}
                </div>
              </div>
              <div className={styles.orderTags}>
                <OrderStatusBadge order={order} />
              </div>
              <ButtonLink href={`/account/orders/${order.orderNumber}`} size="sm" variant="quiet">
                View
              </ButtonLink>
            </div>
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 ? (
        <div className={styles.pagination}>
          <Button
            type="button"
            size="sm"
            variant="quiet"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className={styles.pageInfo}>
            Page {meta.page} of {meta.totalPages}
          </span>
          <Button
            type="button"
            size="sm"
            variant="quiet"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
