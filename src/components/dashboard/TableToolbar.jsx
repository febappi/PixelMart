"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import NativeSelect from "@/components/shared/NativeSelect";

// Search box plus up to a few select filters, used above dashboard tables
const TableToolbar = ({ search, onSearch, placeholder = "Search", filters = [] }) => {
  const [value, setValue] = useState(search || "");
  return (
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
      {onSearch && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSearch(value.trim());
          }}
          className="flex h-11 items-center md:flex-1 gap-2 rounded-[4px] border border-rule-2 bg-paper-2 px-3 focus-within:border-lime"
          role="search"
        >
          <Search className="size-4 text-steel" aria-hidden="true" />
          <label className="sr-only" htmlFor="table-search">{placeholder}</label>
          <input id="table-search" value={value} onChange={(event) => setValue(event.target.value)} onBlur={() => value.trim() !== (search || "") && onSearch(value.trim())} placeholder={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-steel" />
        </form>
      )}
      {filters.map((filter) => (
        <NativeSelect key={filter.label} className="md:w-52" aria-label={filter.label} value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
          {filter.options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </NativeSelect>
      ))}
    </div>
  );
};

export default TableToolbar;
