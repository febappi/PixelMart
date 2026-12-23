"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/shared/EmptyState";
import NativeSelect from "@/components/shared/NativeSelect";
import Pagination from "@/components/shared/Pagination";
import SearchBar from "@/components/shared/SearchBar";
import { FILE_TYPES, SORT_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ratingOptions = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4 and up" },
  { value: "3", label: "3 and up" },
  { value: "2", label: "2 and up" },
];

const listParam = (params, key) => (params.get(key) || "").split(",").filter(Boolean);

// A row of on/off switches: each one is a real filter, and several can be on together
const ToggleChip = ({ active, onClick, children, count }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "flex w-full items-center justify-between gap-3 rounded-[4px] border px-3 py-2 text-left text-[0.92rem] transition-colors",
      active ? "border-lime/60 bg-lime/10 text-ink" : "border-rule text-ink-2 hover:border-rule-2 hover:text-ink",
    )}
  >
    <span className="flex items-center gap-2.5">
      <span className={cn("size-2 rounded-full", active ? "bg-lime" : "bg-rule-2")} aria-hidden="true" />
      {children}
    </span>
    {typeof count === "number" && <span className="num text-xs text-steel">{count}</span>}
  </button>
);

const CategoryPill = ({ active, onClick, children }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={cn("h-10 rounded-full border px-4 text-sm whitespace-nowrap transition-colors", active ? "border-lime bg-lime text-lime-ink" : "border-rule-2 text-ink-2")}
  >
    {children}
  </button>
);

const FilterBody = ({ categories, params, update }) => {
  const selectedCategories = listParam(params, "category");
  const selectedTypes = listParam(params, "fileType");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") || "");

  const toggle = (key, list, value) => {
    const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
    update({ [key]: next.join(",") });
  };

  const applyPrice = (event) => {
    event.preventDefault();
    update({ minPrice, maxPrice });
  };

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-ink">Category</legend>
        <div className="mt-3 grid gap-1.5">
          {categories.map((category) => (
            <ToggleChip
              key={category.slug}
              active={selectedCategories.includes(category.slug)}
              onClick={() => toggle("category", selectedCategories, category.slug)}
              count={category.productCount}
            >
              {category.name}
            </ToggleChip>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-ink">Price range</legend>
        <form onSubmit={applyPrice} className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <label className="sr-only" htmlFor="min-price">Minimum price</label>
          <input id="min-price" type="number" min="0" inputMode="decimal" placeholder="Min $" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} className="num h-10 w-full min-w-0 rounded-[4px] border border-rule-2 bg-paper-2 px-3 text-ink outline-none focus:border-lime" />
          <span className="text-steel">to</span>
          <label className="sr-only" htmlFor="max-price">Maximum price</label>
          <input id="max-price" type="number" min="0" inputMode="decimal" placeholder="Max $" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className="num h-10 w-full min-w-0 rounded-[4px] border border-rule-2 bg-paper-2 px-3 text-ink outline-none focus:border-lime" />
          <Button type="submit" variant="outline" className="col-span-3 h-10">Apply price</Button>
        </form>
      </fieldset>

      <fieldset>
        <legend className="text-ink">Rating</legend>
        <NativeSelect className="mt-3" value={params.get("rating") || ""} onChange={(event) => update({ rating: event.target.value })} aria-label="Minimum rating">
          {ratingOptions.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </NativeSelect>
      </fieldset>

      <fieldset>
        <legend className="text-ink">File type</legend>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILE_TYPES.map((type) => {
            const active = selectedTypes.includes(type);
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => toggle("fileType", selectedTypes, type)}
                className={cn("num h-8 rounded-full border px-3 text-xs transition-colors", active ? "border-lime/60 bg-lime/10 text-lime" : "border-rule text-ink-2 hover:border-rule-2")}
              >
                {type}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
};

const ExploreFilters = ({ categories = [], result }) => {
  const { products = [], total = 0, page = 1, totalPages = 1, limit = 9 } = result || {};
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const paramsKey = params.toString();

  const selectedCategories = listParam(params, "category");

  // Every change resets to page 1 and keeps the other filters
  const update = (changes, { resetPage = true } = {}) => {
    const next = new URLSearchParams(paramsKey);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined) next.delete(key);
      else next.set(key, String(value));
    });
    if (resetPage) next.delete("page");
    startTransition(() => router.push(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false }));
  };

  const activeCount = ["category", "fileType", "minPrice", "maxPrice", "rating"].filter((key) => params.get(key)).length;
  const hasAny = activeCount > 0 || params.get("q");
  const clearAll = () => startTransition(() => router.push(pathname, { scroll: false }));
  const toggleCategory = (slug) =>
    update({ category: (selectedCategories.includes(slug) ? selectedCategories.filter((item) => item !== slug) : [...selectedCategories, slug]).join(",") });

  return (
    <div className="grid gap-10 lg:grid-cols-[270px_minmax(0,1fr)]">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pr-3 pb-6 [scrollbar-color:var(--color-rule-2)_transparent] [scrollbar-width:thin]">
          <FilterBody key={paramsKey} categories={categories} params={params} update={update} />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-col gap-4">
          <SearchBar key={params.get("q") || ""} defaultValue={params.get("q") || ""} size="md" onSearch={(q) => update({ q })} />

          {/* Phones and tablets: categories one tap away, everything else in the Filters panel */}
          <div className="snap-row gap-2 lg:hidden" role="group" aria-label="Categories">
            <CategoryPill active={selectedCategories.length === 0} onClick={() => update({ category: "" })}>All</CategoryPill>
            {categories.map((category) => (
              <CategoryPill key={category.slug} active={selectedCategories.includes(category.slug)} onClick={() => toggleCategory(category.slug)}>
                {category.name}
              </CategoryPill>
            ))}
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="num order-2 text-center text-ink-2 sm:order-1 sm:text-left" aria-live="polite">
              <span className="text-xl text-ink">{total}</span> product{total === 1 ? "" : "s"} found
              {params.get("q") && <span className="text-steel"> for “{params.get("q")}”</span>}
            </p>
            <div className="order-1 grid grid-cols-2 items-center gap-2 sm:order-2 sm:flex">
              <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger render={<Button variant="outline" className="rounded-[4px] lg:hidden" />}>
                  <SlidersHorizontal data-icon="inline-start" />
                  Filters{activeCount > 0 && <span className="num text-lime">{activeCount}</span>}
                </SheetTrigger>
                <SheetContent side="left" className="w-[min(22rem,90vw)] gap-0 border-rule bg-paper">
                  <SheetHeader className="border-b border-rule">
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
                    <FilterBody key={paramsKey} categories={categories} params={params} update={update} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 border-t border-rule p-4">
                    <Button variant="outline" disabled={!hasAny} onClick={clearAll}>Clear</Button>
                    <Button onClick={() => setOpen(false)}>{pending ? "Updating…" : `Show ${total}`}</Button>
                  </div>
                </SheetContent>
              </Sheet>
              <label htmlFor="sort" className="sr-only">Sort products</label>
              <NativeSelect id="sort" className="w-full sm:w-52" value={params.get("sort") || "newest"} onChange={(event) => update({ sort: event.target.value === "newest" ? "" : event.target.value })}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </NativeSelect>
            </div>
          </div>
          {hasAny && (
            <Button variant="ghost" size="sm" className="self-center sm:self-start" onClick={clearAll}>
              <X data-icon="inline-start" /> Clear search and filters
            </Button>
          )}
        </div>

        <div className={cn("mt-8 transition-opacity", pending && "pointer-events-none opacity-50")} aria-busy={pending}>
          {!result ? (
            <EmptyState title="Products could not be loaded" text="The server did not respond. Please refresh in a moment." />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products match"
              text="Try fewer filters, a wider price range or different words."
              action={hasAny && <Button variant="outline" onClick={clearAll}>Clear filters</Button>}
            />
          ) : (
            <div className="space-y-10">
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard key={product._id} product={product} priority={index < 3} />
                ))}
              </div>
              <Pagination
                page={page}
                totalPages={totalPages}
                total={total}
                limit={limit}
                label="products"
                onPageChange={(value) => {
                  update({ page: value > 1 ? value : "" }, { resetPage: false });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExploreFilters;
