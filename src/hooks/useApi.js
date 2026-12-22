"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

// Loads private data from the Express API with the user's JWT.
// "loading" is derived from which request the stored result belongs to, so no state is set synchronously.
export const useApi = (path, { auth = true } = {}) => {
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [version, setVersion] = useState(0);
  const key = path ? `${path}#${version}` : null;

  useEffect(() => {
    if (!path) return undefined;
    let cancelled = false;
    apiFetch(path, { auth })
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((error) => !cancelled && setResult({ key, data: null, error }));
    return () => {
      cancelled = true;
    };
  }, [path, auth, key]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const current = result.key === key;
  // While reloading the same path, keep showing the previous data
  const samePath = result.key?.split("#")[0] === path;

  return {
    data: current || samePath ? result.data : null,
    error: current ? result.error : null,
    loading: !current,
    refreshing: !current && samePath,
    reload,
  };
};
