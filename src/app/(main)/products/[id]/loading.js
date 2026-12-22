import { Skeleton } from "@/components/ui/skeleton";

export default function ProductLoading() {
  return (
    <div className="shell py-10">
      <Skeleton className="h-4 w-64 bg-paper-3" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        <Skeleton className="aspect-[4/3] w-full bg-paper-3" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-28 bg-paper-3" />
          <Skeleton className="h-12 w-4/5 bg-paper-3" />
          <Skeleton className="h-5 w-full bg-paper-3" />
          <Skeleton className="h-5 w-2/3 bg-paper-3" />
          <Skeleton className="mt-6 h-72 w-full bg-paper-3" />
        </div>
      </div>
    </div>
  );
}
