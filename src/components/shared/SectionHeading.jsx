import { cn } from "@/lib/utils";

// One heading style for every section: same face, size and colour site-wide
const SectionHeading = ({ title, lead, action, className, as: Tag = "h2" }) => (
  <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", className)}>
    <div className="max-w-2xl">
      <Tag className="section-title">{title}</Tag>
      {lead && <p className="section-lead mt-4">{lead}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export default SectionHeading;
