import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export const Stars = ({ value = 0, size = "size-3.5", className }) => (
  <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} out of 5`}>
    {[1, 2, 3, 4, 5].map((star) => (
      <Star key={star} className={cn(size, star <= Math.round(value) ? "fill-lime text-lime" : "text-rule-2")} aria-hidden="true" />
    ))}
  </span>
);

// Rating as a measured figure: 4.8 with the review count muted
export const Rating = ({ value = 0, count = 0, className }) => (
  <span className={cn("num inline-flex items-center gap-1.5 text-sm text-ink-2", className)}>
    <Star className="size-3.5 fill-lime text-lime" aria-hidden="true" />
    {count > 0 ? Number(value).toFixed(1) : "New"}
    {count > 0 && <span className="text-steel">({count})</span>}
  </span>
);
