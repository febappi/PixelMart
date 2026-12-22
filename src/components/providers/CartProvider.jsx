"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "pixelmart_cart";
const EMPTY = "[]";
const listeners = new Set();

// The cart lives in localStorage and is shared across tabs. Prices here are for display only;
// the server recalculates every price from the database at checkout.
const readRaw = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) || EMPTY;
  } catch {
    return EMPTY;
  }
};

const subscribe = (listener) => {
  listeners.add(listener);
  const onStorage = (event) => event.key === STORAGE_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
};

const writeItems = (items) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 20)));
  listeners.forEach((listener) => listener());
};

const parse = (raw) => {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item) => item?._id) : [];
  } catch {
    return [];
  }
};

const noopSubscribe = () => () => {};

export const CartProvider = ({ children }) => {
  const raw = useSyncExternalStore(subscribe, readRaw, () => EMPTY);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const items = useMemo(() => parse(raw), [raw]);

  const addItem = useCallback((product) => {
    const current = parse(readRaw());
    if (current.some((item) => item._id === product._id)) return false;
    writeItems([
      ...current,
      {
        _id: product._id,
        name: product.name,
        thumbnail: product.thumbnail,
        categoryName: product.categoryName,
        fileType: product.fileType,
        sellerName: product.sellerName,
        price: product.price,
        discountPrice: product.discountPrice ?? null,
      },
    ]);
    return true;
  }, []);

  const removeItem = useCallback((id) => writeItems(parse(readRaw()).filter((item) => item._id !== id)), []);
  const removeMany = useCallback((ids) => writeItems(parse(readRaw()).filter((item) => !ids.includes(item._id))), []);
  const clear = useCallback(() => writeItems([]), []);
  const has = useCallback((id) => items.some((item) => item._id === id), [items]);

  const value = useMemo(() => ({ items, ready, count: items.length, addItem, removeItem, removeMany, clear, has }), [items, ready, addItem, removeItem, removeMany, clear, has]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
};
