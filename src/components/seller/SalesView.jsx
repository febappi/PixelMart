"use client";

import Image from "next/image";
import { useState } from "react";
import { Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import { useApi } from "@/hooks/useApi";
import { formatDate, formatMoneyExact } from "@/lib/format";
import { toQuery } from "@/lib/query";

// Sales: one row per product sold, with gross, commission and net
const SalesView = () => {
  const [query, setQuery] = useState({ productId: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/orders/seller/sales${toQuery({ ...query, limit: 10 })}`);
  const products = useApi("/products/seller/mine?limit=50");

  const columns = [
    { key: "order", label: "Order ID", render: (sale) => <span className="num text-ink">{sale.orderNumber}</span> },
    {
      key: "product",
      label: "Product",
      mobileFull: true,
      render: (sale) => (
        <div className="flex items-center gap-3">
          <span className="relative h-9 w-11 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
            {sale.thumbnail && <Image src={sale.thumbnail} alt="" fill sizes="44px" className="object-cover" />}
          </span>
          <span className="line-clamp-1 text-ink">{sale.product}</span>
        </div>
      ),
    },
    { key: "date", label: "Purchased", render: (sale) => <span className="num text-ink-2">{formatDate(sale.purchasedAt)}</span> },
    { key: "qty", label: "Qty", align: "right", render: (sale) => <span className="num">{sale.quantity}</span> },
    { key: "gross", label: "Gross", align: "right", render: (sale) => <span className="num">{formatMoneyExact(sale.gross)}</span> },
    { key: "commission", label: "Commission", align: "right", render: (sale) => <span className="num text-steel">−{formatMoneyExact(sale.commission)}</span> },
    { key: "net", label: "Net earning", align: "right", render: (sale) => <span className="num text-lime">{formatMoneyExact(sale.net)}</span> },
  ];

  return (
    <>
      <PageHeader title="Sales" description="Every paid sale of your products. PixelMart keeps 10% as commission." />
      <TableToolbar
        filters={[
          {
            label: "Product",
            value: query.productId,
            onChange: (productId) => setQuery({ productId, page: 1 }),
            options: [{ value: "", label: "All products" }, ...(products.data?.products || []).map((product) => ({ value: product._id, label: product.name }))],
          },
        ]}
      />
      {error ? (
        <EmptyState title="Sales could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.sales} rowKey={(sale) => `${sale.orderId}-${sale.productId}`} loading={loading && !data} empty={<EmptyState icon={Receipt} title="No sales yet" text="Sales appear here as soon as a buyer's payment is confirmed." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="sales" />}
        </div>
      )}
    </>
  );
};

export default SalesView;
