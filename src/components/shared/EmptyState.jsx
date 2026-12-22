import { cn } from "@/lib/utils";

const EmptyState = ({ title, text, action, icon: Icon, className }) => (
  <div className={cn("ticks flex flex-col items-center justify-center gap-3 px-6 py-16 text-center", className)}>
    {Icon && <Icon className="size-7 text-steel" aria-hidden="true" />}
    <h3 className="text-xl">{title}</h3>
    {text && <p className="max-w-md text-ink-2">{text}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export default EmptyState;
