import { Skeleton } from "@/components/ui/skeleton";
import { StatGrid, StatTileSkeleton } from "@/components/dashboard/StatTile";

// Dashboard placeholder: heading, four stat tiles and a chart-sized block
export default function DashboardLoading() {
  return (
    <div aria-busy="true" aria-label="Loading dashboard">
      <Skeleton className="h-9 w-64 bg-paper-3" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full bg-paper-3" />
      <div className="mt-8">
        <StatGrid>
          {Array.from({ length: 4 }, (_, index) => <StatTileSkeleton key={index} />)}
        </StatGrid>
      </div>
      <Skeleton className="mt-8 h-72 w-full bg-paper-3" />
    </div>
  );
}
