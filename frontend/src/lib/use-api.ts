"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiError, apiFetch } from "./api";

type State<T> = { data: T | null; error: string | null; status: number | null; loading: boolean };

/** GET a path from the API. Pass null to skip the request. Changing the path fetches again. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T>>({
    data: null,
    error: null,
    status: null,
    loading: path !== null,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (path === null) {
      setState({ data: null, error: null, status: null, loading: false });
      return;
    }
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null, status: null }));
    apiFetch<T>(path)
      .then((data) => {
        if (!cancelled) setState({ data, error: null, status: 200, loading: false });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const known = error instanceof ApiError;
        setState({
          data: null,
          error: known ? error.message : "Something went wrong. Try again.",
          status: known ? error.status : null,
          loading: false,
        });
      });
    return () => {
      cancelled = true;
    };
  }, [path, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

export function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}
