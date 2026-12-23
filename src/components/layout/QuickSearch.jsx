"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { dashboardNav } from "@/components/dashboard/nav";
import { apiFetch } from "@/lib/api";
import { finalPrice, formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const sitePages = [
  { label: "Home", href: "/" },
  { label: "Explore products", href: "/products" },
  { label: "Compare products", href: "/compare" },
  { label: "Cart", href: "/cart" },
  { label: "Become a seller", href: "/become-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// Search from anywhere: products as you type, plus every page this user can open. Ctrl K or / opens it.
const QuickSearch = ({ role, className }) => {
  const router = useRouter();
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [active, setActive] = useState(0);
  const [found, setFound] = useState({ q: "", products: [] });
  const q = value.trim();

  useEffect(() => {
    const onKey = (event) => {
      const typing = event.target.closest?.("input, textarea, select, [contenteditable]");
      const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      if (!shortcut && !(event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey)) return;
      event.preventDefault();
      // Never open on top of another dialog, such as a half-filled form
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) return;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (q.length < 2) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      apiFetch(`/products?q=${encodeURIComponent(q)}&limit=5`, { signal: controller.signal })
        .then((data) => setFound({ q, products: data.products }))
        .catch(() => !controller.signal.aborted && setFound({ q, products: [] }));
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  const searching = q.length >= 2 && found.q !== q;
  const results = useMemo(() => {
    const pages = [...(role ? dashboardNav[role].map((item) => ({ label: item.label, href: item.href, hint: "Dashboard" })) : []), ...sitePages];
    const matches = q ? pages.filter((page) => page.label.toLowerCase().includes(q.toLowerCase())) : pages;
    const products = q.length >= 2 ? found.products.map((product) => ({ label: product.name, href: `/products/${product._id}`, product })) : [];
    const all = q.length >= 2 ? [{ label: `See all results for "${q}"`, href: `/products?q=${encodeURIComponent(q)}` }] : [];
    return [...products, ...matches.slice(0, q ? 5 : 8), ...all];
  }, [q, role, found]);
  const current = Math.min(active, results.length - 1);

  const close = () => {
    setOpen(false);
    setValue("");
    setActive(0);
  };
  const go = (item) => {
    if (!item) return;
    close();
    router.push(item.href);
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      go(results[current]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (current + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
      setActive(next);
      listRef.current?.children[next]?.scrollIntoView({ block: "nearest" });
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("inline-flex size-10 items-center justify-center gap-2.5 rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink xl:h-10 xl:w-auto xl:border xl:border-rule-2 xl:px-3.5", className)}
        aria-label="Search products and pages"
      >
        <Search className="size-5 xl:size-4" />
        <span className="hidden text-[0.95rem] text-steel xl:inline">Search</span>
        <kbd className="num hidden rounded-[3px] border border-rule-2 px-1.5 text-xs text-steel xl:inline">Ctrl K</kbd>
      </button>
      <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
        <DialogContent showCloseButton={false} className="top-[12svh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogTitle className="sr-only">Search PixelMart</DialogTitle>
          <DialogDescription className="sr-only">Type to find products and pages. Use the arrow keys to move and Enter to open.</DialogDescription>
          <div className="flex items-center gap-3 border-b border-rule px-4">
            <Search className={cn("size-5 shrink-0", searching ? "animate-pulse text-lime" : "text-steel")} aria-hidden="true" />
            <input
              autoFocus
              role="combobox"
              aria-expanded="true"
              aria-controls="quick-results"
              aria-activedescendant={results.length ? `quick-${current}` : undefined}
              aria-label="Search products and pages"
              value={value}
              maxLength={80}
              onChange={(event) => { setValue(event.target.value); setActive(0); }}
              onKeyDown={onKeyDown}
              placeholder="Search products and pages"
              className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-steel"
            />
            <kbd className="num rounded-[3px] border border-rule-2 px-1.5 text-xs text-steel">Esc</kbd>
          </div>
          <ul ref={listRef} id="quick-results" role="listbox" aria-label="Results" className="max-h-[56svh] overflow-y-auto p-2">
            {results.map((item, index) => (
              <li
                key={`${item.href}-${item.label}`}
                id={`quick-${index}`}
                role="option"
                aria-selected={index === current}
                onMouseMove={() => setActive(index)}
                onClick={() => go(item)}
                className={cn("flex cursor-pointer items-center gap-3 rounded-[4px] px-3 py-2.5", index === current ? "bg-paper-3 text-ink" : "text-ink-2")}
              >
                {item.product && (
                  <span className="relative h-9 w-12 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                    <Image src={item.product.thumbnail} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate">
                  {item.label}
                  {item.product && <span className="block truncate text-sm text-steel">{item.product.categoryName} by {item.product.sellerName}</span>}
                </span>
                {item.product ? <span className="num text-sm text-ink">{formatMoney(finalPrice(item.product))}</span> : item.hint && <span className="text-xs text-steel">{item.hint}</span>}
                <CornerDownLeft className={cn("size-3.5 shrink-0 text-lime", index !== current && "invisible")} aria-hidden="true" />
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default QuickSearch;
