import { cn } from "@/lib/utils";

// A small scanning bar, used while the AI or a slow request is working
const ScanLoader = ({ label = "Scanning", className }) => (
  <div className={cn("flex items-center gap-3 text-sm text-ink-2", className)} role="status" aria-live="polite">
    <span className="relative h-1 w-24 overflow-hidden rounded-full bg-paper-3">
      <span className="absolute inset-y-0 left-0 w-1/3 animate-[scan_1.2s_ease-in-out_infinite] rounded-full bg-lime" />
    </span>
    {label}
  </div>
);

export default ScanLoader;
