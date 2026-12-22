"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Products picked for comparison (up to 3), kept in the browser
const KEY = "pixelmart_compare";
export const MAX_COMPARE = 3;
const listeners = new Set();

const read = () => {
  try {
    return localStorage.getItem(KEY) || "[]";
  } catch {
    return "[]";
  }
};

const subscribe = (listener) => {
  listeners.add(listener);
  const onStorage = (event) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

const parse = (raw) => {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id) => typeof id === "string").slice(0, MAX_COMPARE) : [];
  } catch {
    return [];
  }
};

const write = (ids) => {
  localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX_COMPARE)));
  listeners.forEach((listener) => listener());
};

export const useCompare = () => {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const ids = useMemo(() => parse(raw), [raw]);

  // Returns "added", "removed" or "full"
  const toggle = useCallback((id) => {
    const current = parse(read());
    if (current.includes(id)) {
      write(current.filter((item) => item !== id));
      return "removed";
    }
    if (current.length >= MAX_COMPARE) return "full";
    write([...current, id]);
    return "added";
  }, []);

  const remove = useCallback((id) => write(parse(read()).filter((item) => item !== id)), []);
  const clear = useCallback(() => write([]), []);

  return { ids, toggle, remove, clear, has: (id) => ids.includes(id) };
};
