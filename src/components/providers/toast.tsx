"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

type ToastKind = "success" | "error" | "info";

type ToastItem = {
  id: number;
  message: string;
  kind: ToastKind;
};

type ToastContextValue = {
  toast: (message: string, kind?: ToastKind) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const toast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = nextId.current++;
    setItems((current) => [...current, { id, message, kind }]);
    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "fixed",
          left: "50%",
          bottom: 24,
          zIndex: 80,
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          width: "min(92vw, 420px)",
          pointerEvents: "none",
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            role="status"
            style={{
              padding: "12px 18px",
              borderRadius: 999,
              fontWeight: 700,
              fontSize: 14,
              textAlign: "center",
              boxShadow: "0 10px 30px rgba(42, 26, 51, 0.25)",
              background:
                item.kind === "error"
                  ? "var(--red)"
                  : item.kind === "info"
                    ? "var(--marigold)"
                    : "var(--ink)",
              color: item.kind === "info" ? "var(--ink)" : "#fff",
            }}
          >
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
}
