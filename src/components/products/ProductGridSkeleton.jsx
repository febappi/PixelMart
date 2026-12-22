import { Skeleton } from "@/components/ui/skeleton";

export const ProductCardSkeleton = () => (
  <div className="ticks flex h-full flex-col bg-paper-2/60 p-3">
    <Skeleton className="aspect-[4/3] w-full rounded-[3px] bg-paper-3" />
    <div className="space-y-3 px-1.5 pt-4 pb-1.5">
      <Skeleton className="h-3 w-24 bg-paper-3" />
      <Skeleton className="h-5 w-4/5 bg-paper-3" />
      <Skeleton className="h-3 w-1/3 bg-paper-3" />
      <Skeleton className="h-9 w-full bg-paper-3" />
      <div className="flex justify-between pt-2">
        <Skeleton className="h-6 w-16 bg-paper-3" />
        <Skeleton className="h-9 w-28 rounded-full bg-paper-3" />
      </div>
    </div>
  </div>
);

const ProductGridSkeleton = ({ count = 6, className = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" }) => (
  <div className={`grid gap-5 ${className}`}>
    {Array.from({ length: count }, (_, index) => (
      <ProductCardSkeleton key={index} />
    ))}
  </div>
);

export default ProductGridSkeleton;
