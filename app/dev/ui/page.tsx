"use client";

import { useState } from "react";
import { notFound } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  PriceTag,
  Rating,
  SelectField,
  Skeleton,
  TextAreaField,
  TextField,
} from "@/components/ui";
import { useToast } from "@/components/providers/toast";

export default function UiShowcasePage() {
  if (process.env.NODE_ENV === "production") notFound();

  const { toast } = useToast();
  const [name, setName] = useState("");

  return (
    <div className="container section stack" style={{ gap: 28 }}>
      <div>
        <p className="eyebrow">Developer</p>
        <h1 className="page-title">UI showcase</h1>
        <p className="muted">
          Shared primitives used across the storefront and owner dashboard. This page is not linked
          from the public site.
        </p>
      </div>

      <Card padded className="stack">
        <h2 className="section-title">Buttons</h2>
        <div className="row-wrap">
          <Button onClick={() => toast("Primary toast")}>Primary</Button>
          <Button variant="secondary" onClick={() => toast("Secondary", "info")}>
            Secondary
          </Button>
          <Button variant="quiet">Quiet</Button>
          <Button variant="danger" onClick={() => toast("Something failed", "error")}>
            Danger
          </Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
          <Button size="sm">Small</Button>
        </div>
      </Card>

      <Card padded className="stack">
        <h2 className="section-title">Form fields</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 16,
          }}
        >
          <TextField
            label="Your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            hint="We only use this on your order"
          />
          <TextField label="Phone" type="tel" placeholder="10-digit mobile" required />
          <TextField label="PIN code" error="Enter a valid 6-digit PIN code" defaultValue="12" />
          <SelectField label="Sort by" defaultValue="popular">
            <option value="popular">Most popular</option>
            <option value="latest">Latest</option>
          </SelectField>
        </div>
        <TextAreaField label="Notes for the maker" placeholder="Colours, names, wrapping…" />
        <Field label="Plain field wrapper" htmlFor="plain">
          <input id="plain" placeholder="Any input" />
        </Field>
        <label className="checkbox-row">
          <input type="checkbox" defaultChecked /> Customisable
        </label>
      </Card>

      <Card padded className="stack">
        <h2 className="section-title">Badges & prices</h2>
        <div className="row-wrap">
          <Badge>Default</Badge>
          <Badge tone="rose">Rose</Badge>
          <Badge tone="green">In stock</Badge>
          <Badge tone="amber">Low stock</Badge>
          <Badge tone="red">Cancelled</Badge>
          <Badge tone="blue">Razorpay</Badge>
          <Badge tone="ink">Bestseller</Badge>
        </div>
        <div className="row-wrap" style={{ gap: 24 }}>
          <PriceTag paise={45000} />
          <PriceTag paise={45000} compareAtPaise={59900} />
          <Rating value={4.5} />
        </div>
      </Card>

      <Card padded className="stack">
        <h2 className="section-title">Loading & states</h2>
        <div className="grid">
          <Skeleton height={140} />
          <Skeleton height={140} />
          <Skeleton height={140} />
        </div>
        <EmptyState
          title="Your cart is empty"
          description="Find something that makes you smile."
          action={<Button>Start shopping</Button>}
        />
        <ErrorState
          message="Could not load the catalogue."
          onRetry={() => toast("Retry clicked", "info")}
        />
      </Card>
    </div>
  );
}
