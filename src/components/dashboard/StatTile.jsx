import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// One measured figure in a tick frame. "live" marks the one value that matters most on the page.
const StatTile = ({ label, value, unit, hint, live = false, icon: Icon }) => (
  <div className={cn("ticks flex flex-col gap-2 bg-paper-2/60 p-5", live && "ticks-lime")}>
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-ink-2">{label}</p>
      {Icon && <Icon className={cn("size-4", live ? "text-lime" : "text-steel")} aria-hidden="true" />}
    </div>
    <p className={cn("num text-[2rem] leading-tight font-extralight", live ? "text-lime" : "text-ink")}>
      {value}
      {unit && <span className="u">{unit}</span>}
    </p>
    {hint && <p className="text-xs text-steel">{hint}</p>}
  </div>
);

export const StatTileSkeleton = () => (
  <div className="ticks space-y-3 bg-paper-2/60 p-5">
    <Skeleton className="h-4 w-24 bg-paper-3" />
    <Skeleton className="h-9 w-20 bg-paper-3" />
  </div>
);

export const StatGrid = ({ children, className }) => <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>{children}</div>;

export default StatTile;
