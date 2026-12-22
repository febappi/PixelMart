import ProductGridSkeleton from "@/components/products/ProductGridSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function ExploreLoading() {
  return (
    <div className="shell py-12 md:py-16">
      <Skeleton className="h-12 w-72 bg-paper-3" />
      <Skeleton className="mt-4 h-5 w-full max-w-xl bg-paper-3" />
      <div className="mt-10 grid gap-10 lg:grid-cols-[270px_minmax(0,1fr)]">
        <div className="hidden space-y-2 lg:block">
          {Array.from({ length: 9 }, (_, index) => <Skeleton key={index} className="h-10 w-full bg-paper-3" />)}
        </div>
        <div>
          <Skeleton className="h-14 w-full rounded-full bg-paper-3" />
          <div className="mt-8">
            <ProductGridSkeleton className="sm:grid-cols-2 xl:grid-cols-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
