import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// A log-style table. Cells stay on one line except the main text column (mobileFull).
// On small screens each row becomes a stacked card using the column labels.
const DataTable = ({ columns, rows, rowKey = (row) => row._id, empty, loading, skeletonRows = 5 }) => {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: skeletonRows }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full bg-paper-3" />
        ))}
      </div>
    );
  }
  if (!rows?.length) return empty || null;

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-rule-2 text-sm text-steel">
              {columns.map((column) => (
                <th key={column.key} scope="col" className={cn("px-3 py-3 font-normal whitespace-nowrap first:pl-0 last:pr-0", column.align === "right" && "text-right")}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className="border-b border-rule align-middle transition-colors hover:bg-paper-2/70">
                {columns.map((column) => (
                  <td key={column.key} className={cn("px-3 py-3.5 first:pl-0 last:pr-0", !column.mobileFull && "whitespace-nowrap", column.align === "right" && "text-right", column.className)}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-[4px] border border-rule bg-paper-2/60 p-4">
            <dl className="space-y-2.5">
              {columns.map((column) => (
                <div key={column.key} className={cn("flex items-start justify-between gap-4", column.mobileFull && "flex-col gap-1.5")}>
                  <dt className="shrink-0 text-sm text-steel">{column.label}</dt>
                  <dd className={cn("min-w-0 text-right", column.mobileFull && "w-full text-left")}>{column.render ? column.render(row) : row[column.key]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
};

export default DataTable;
