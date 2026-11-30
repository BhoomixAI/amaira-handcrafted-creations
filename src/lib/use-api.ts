"use client";

import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "./api";

type ApiResult<T> = {
  key: string;
  data: T | null;
  error: string | null;
};

export function useApi<T>(path: string | null) {
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState<ApiResult<T> | null>(null);
  const key = path ? `${path}|${nonce}` : null;

  useEffect(() => {
    if (!path || !key) return;

    let cancelled = false;
    const currentKey = key;

    async function run() {
      try {
        const data = await api.get<T>(path as string);
        if (!cancelled) setResult({ key: currentKey, data, error: null });
      } catch (err) {
        if (!cancelled) setResult({ key: currentKey, data: null, error: errorMessage(err) });
      }
    }

    void run();

    return () => {
      cancelled = true;
    };
  }, [path, key]);

  const refresh = useCallback(() => setNonce((value) => value + 1), []);
  const current = result && result.key === key ? result : null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: Boolean(path) && current === null,
    refresh,
  };
}
