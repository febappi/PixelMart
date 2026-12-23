import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

// Shown next to a seller's name after an admin has verified them. withLabel adds the word for larger places.
const VerifiedBadge = ({ withLabel = false, className }) => (
  <span className={cn("inline-flex shrink-0 items-center gap-1 align-middle text-lime", withLabel && "rounded-full border border-lime/40 px-2.5 py-1 text-xs", className)} title="Verified seller: PixelMart has checked who they are">
    <BadgeCheck className="size-4" aria-hidden="true" />
    <span className={cn(!withLabel && "sr-only")}>Verified seller</span>
  </span>
);

export default VerifiedBadge;
