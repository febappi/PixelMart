// The same title block on every dashboard page
const PageHeader = ({ title, description, action }) => (
  <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div className="max-w-2xl">
      <h1 className="text-[clamp(1.9rem,1.5rem+1.4vw,2.6rem)]">{title}</h1>
      {description && <p className="mt-2 text-ink-2">{description}</p>}
    </div>
    {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
  </div>
);

export default PageHeader;
