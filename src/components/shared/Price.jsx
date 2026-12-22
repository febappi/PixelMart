import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

// The discounted price is the found value, so it carries the lime signal
const Price = ({ price, discountPrice, className, size = "text-lg" }) => {
  const hasDiscount = discountPrice !== null && discountPrice !== undefined && discountPrice < price;
  return (
    <span className={cn("num inline-flex items-baseline gap-2", className)}>
      <span className={cn(size, hasDiscount ? "text-lime" : "text-ink")}>{formatMoney(hasDiscount ? discountPrice : price)}</span>
      {hasDiscount && <span className="text-sm text-steel line-through">{formatMoney(price)}</span>}
    </span>
  );
};

export default Price;
