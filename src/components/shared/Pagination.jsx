"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const pageList = (page, totalPages) => {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  return [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);
};

// Page numbers with gaps, plus a count of what is shown
const Pagination = ({ page, totalPages, total, limit, onPageChange, label = "results" }) => {
  if (!total) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  const pages = pageList(page, totalPages);

  return (
    <nav className="flex flex-col items-center justify-between gap-4 sm:flex-row" aria-label="Pagination">
      <p className="num text-sm text-steel">
        {from}–{to} of {total} {label}
      </p>
      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          <Button variant="outline" size="icon" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
            <ChevronLeft />
          </Button>
          {pages.map((value, index) => (
            <span key={value} className="flex items-center gap-1.5">
              {index > 0 && value - pages[index - 1] > 1 && <span className="px-1 text-steel">…</span>}
              <Button
                variant={value === page ? "default" : "outline"}
                size="icon"
                className="num"
                onClick={() => onPageChange(value)}
                aria-current={value === page ? "page" : undefined}
                aria-label={`Page ${value}`}
              >
                {value}
              </Button>
            </span>
          ))}
          <Button variant="outline" size="icon" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
            <ChevronRight />
          </Button>
        </div>
      )}
    </nav>
  );
};

export default Pagination;
