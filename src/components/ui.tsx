"use client";

import Link from "next/link";
import { useId } from "react";
import { formatPaise } from "@/lib/format";

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn btn-primary",
  secondary: "btn btn-secondary",
  quiet: "btn btn-quiet",
  danger: "btn btn-danger",
};

export function buttonClass(variant: ButtonVariant = "primary", extra?: string): string {
  return cx(buttonVariants[variant], extra);
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  block?: boolean;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  size = "md",
  block,
  loading,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cx(
        buttonClass(variant),
        size === "sm" && "btn-sm",
        block && "btn-block",
        className,
      )}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}

type ButtonLinkProps = React.ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  block?: boolean;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  block,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={cx(
        buttonClass(variant),
        size === "sm" && "btn-sm",
        block && "btn-block",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span
      role="status"
      aria-label={label}
      style={{
        width: 16,
        height: 16,
        borderRadius: "50%",
        border: "2px solid currentColor",
        borderTopColor: "transparent",
        display: "inline-block",
        animation: "spin 0.7s linear infinite",
      }}
    >
      <style>{"@keyframes spin{to{transform:rotate(360deg)}}"}</style>
    </span>
  );
}

export function Card({
  children,
  className,
  padded,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { padded?: boolean }) {
  return (
    <div {...props} className={cx("card", padded && "card-pad", className)}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "default",
  className,
}: {
  children: React.ReactNode;
  tone?: "default" | "rose" | "green" | "amber" | "red" | "blue" | "ink";
  className?: string;
}) {
  return (
    <span className={cx("badge", tone !== "default" && `badge-${tone}`, className)}>
      {children}
    </span>
  );
}

type FieldProps = {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
};

export function Field({ label, htmlFor, hint, error, required, children, className }: FieldProps) {
  return (
    <div className={cx("field", className)}>
      <label htmlFor={htmlFor}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children}
      {hint && !error ? <span className="field-hint">{hint}</span> : null}
      {error ? (
        <span className="field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({ label, hint, error, required, id, ...props }: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <Field
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={props.className}
    >
      <input id={inputId} aria-invalid={error ? true : undefined} required={required} {...props} />
    </Field>
  );
}

type TextAreaFieldProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextAreaField({ label, hint, error, required, id, ...props }: TextAreaFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <Field
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={props.className}
    >
      <textarea
        id={inputId}
        aria-invalid={error ? true : undefined}
        required={required}
        {...props}
      />
    </Field>
  );
}

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function SelectField({
  label,
  hint,
  error,
  required,
  id,
  children,
  ...props
}: SelectFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  return (
    <Field
      label={label}
      htmlFor={inputId}
      hint={hint}
      error={error}
      required={required}
      className={props.className}
    >
      <select id={inputId} aria-invalid={error ? true : undefined} required={required} {...props}>
        {children}
      </select>
    </Field>
  );
}

export function PriceTag({
  paise,
  compareAtPaise,
  className,
}: {
  paise: number;
  compareAtPaise?: number | null;
  className?: string;
}) {
  return (
    <span className={cx("row", className)} style={{ gap: 8 }}>
      <span className="price" style={{ fontSize: 20 }}>
        {formatPaise(paise)}
      </span>
      {compareAtPaise && compareAtPaise > paise ? (
        <span className="strike small">{formatPaise(compareAtPaise)}</span>
      ) : null}
    </span>
  );
}

export function Skeleton({
  width = "100%",
  height = 16,
  radius,
  className,
}: {
  width?: number | string;
  height?: number | string;
  radius?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx("skeleton", className)}
      style={{ width, height, borderRadius: radius }}
    />
  );
}

export function EmptyState({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <Card
      padded
      style={{
        padding: 40,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        alignItems: "center",
      }}
    >
      <h2 style={{ fontSize: 24, fontWeight: 800 }}>{title}</h2>
      {description ? <p className="muted">{description}</p> : null}
      {children}
      {action}
    </Card>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card
      padded
      role="alert"
      style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}
    >
      <strong style={{ fontSize: 18 }}>Something went wrong</strong>
      <p className="muted">{message}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </Card>
  );
}

export function Rating({ value }: { value: number }) {
  const stars = Math.max(0, Math.min(5, Math.round(value)));
  return (
    <span aria-label={`${stars} out of 5 stars`} style={{ color: "var(--rose)", letterSpacing: 2 }}>
      {"★".repeat(stars)}
      <span aria-hidden="true" style={{ color: "var(--border-strong)" }}>
        {"★".repeat(5 - stars)}
      </span>
    </span>
  );
}
