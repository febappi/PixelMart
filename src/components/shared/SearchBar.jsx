"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Reusable search: sends the keyword to Explore Products in the URL (?q=...)
const SearchBar = ({ defaultValue = "", onSearch, className, size = "lg", placeholder = "Search by name, creator, software or type" }) => {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  const submit = (event) => {
    event.preventDefault();
    const q = value.trim();
    if (onSearch) return onSearch(q);
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <form onSubmit={submit} role="search" className={cn("flex w-full items-center gap-2 rounded-full border border-rule-2 bg-paper-2 p-1.5 pl-4 focus-within:border-lime", className)}>
      <Search className="size-5 shrink-0 text-steel" aria-hidden="true" />
      <label htmlFor="site-search" className="sr-only">Search products</label>
      <input
        id="site-search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className={cn("min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-steel", size === "lg" ? "h-11 text-base" : "h-9 text-[0.95rem]")}
        maxLength={80}
      />
      <Button type="submit" size={size === "lg" ? "lg" : "default"} className="shrink-0">
        Search
      </Button>
    </form>
  );
};

export default SearchBar;
