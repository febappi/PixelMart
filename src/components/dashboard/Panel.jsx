import { cn } from "@/lib/utils";

// A titled block for charts and tables inside dashboards
const Panel = ({ title, description, action, children, className }) => (
  <section className={cn("rounded-[4px] border border-rule bg-paper-2/40", className)}>
    {(title || action) && (
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-5 py-4">
        <div>
          {title && <h2 className="text-lg tracking-[-0.01em]">{title}</h2>}
          {description && <p className="text-sm text-steel">{description}</p>}
        </div>
        {action}
      </div>
    )}
    <div className="p-5">{children}</div>
  </section>
);

export default Panel;
