import { cn } from "@/lib/utils";

// One heading style for every section: same face, size and colour site-wide.
// Centred on phones; from tablets up the heading sits left and the action right, unless `centered` is set.
const SectionHeading = ({ title, lead, action, centered = false, className, as: Tag = "h2" }) => (
  <div className={cn("flex flex-col items-center gap-6 text-center", !centered && "md:flex-row md:items-end md:justify-between md:text-left", className)}>
    <div className="max-w-2xl">
      <Tag className="section-title">{title}</Tag>
      {lead && <p className={cn("section-lead mx-auto mt-4", !centered && "md:mx-0")}>{lead}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export default SectionHeading;
