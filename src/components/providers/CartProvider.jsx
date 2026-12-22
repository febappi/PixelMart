"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "pixelmart_cart";

// The cart lives in the browser. Prices shown here are for display only; the server recalculates
// every price from the database at checkout.
export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) setItems(saved.filter((item) => item?._id).slice(0, 20));
    } catch {
      // ignore a broken saved cart
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const addItem = useCallback((product) => {
    let added = false;
    setItems((current) => {
      if (current.some((item) => item._id === product._id)) return current;
      added = true;
      return [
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
      ].slice(0, 20);
    });
    return added;
  }, []);

  const removeItem = useCallback((id) => setItems((current) => current.filter((item) => item._id !== id)), []);
  const removeMany = useCallback((ids) => setItems((current) => current.filter((item) => !ids.includes(item._id))), []);
  const clear = useCallback(() => setItems([]), []);
  const has = useCallback((id) => items.some((item) => item._id === id), [items]);

  const value = useMemo(() => ({ items, ready, count: items.length, addItem, removeItem, removeMany, clear, has }), [items, ready, addItem, removeItem, removeMany, clear, has]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
};
