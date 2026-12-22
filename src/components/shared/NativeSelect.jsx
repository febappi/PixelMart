import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// A styled native select: reliable on phones and with keyboards
const NativeSelect = ({ className, children, ...props }) => (
  <div className={cn("relative", className)}>
    <select
      className="h-11 w-full cursor-pointer appearance-none rounded-[4px] border border-rule-2 bg-paper-2 pr-10 pl-3.5 text-[0.95rem] text-ink transition-colors outline-none focus-visible:border-lime"
      {...props}
    >
      {children}
    </select>
    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-steel" aria-hidden="true" />
  </div>
);

export default NativeSelect;
