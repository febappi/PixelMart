"use client";

import Link from "next/link";
import { useState } from "react";
import { RefreshCw, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate, formatMoneyExact, orderNumber } from "@/lib/format";
import OrderDialog from "./OrderDialog";

const LIMIT = 10;

// My Purchases: Order ID, date, products, total, payment status, order status, details
const PurchasesView = () => {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi(`/orders/mine?page=${page}&limit=${LIMIT}`);
  const [selected, setSelected] = useState(null);

  const open = async (order) => {
    try {
      setSelected(await apiFetch(`/orders/${order._id}`, { auth: true }));
    } catch (requestError) {
      toast.error(requestError.message);
    }
  };

  const columns = [
    { key: "id", label: "Order ID", render: (order) => <span className="num text-ink">{orderNumber(order)}</span> },
    { key: "date", label: "Date", render: (order) => <span className="num text-ink-2">{formatDate(order.createdAt)}</span> },
    {
      key: "products",
      label: "Products",
      mobileFull: true,
      render: (order) => (
        <div className="max-w-xs">
          <p className="truncate text-ink">{order.items.map((item) => item.name).join(", ")}</p>
          <p className="text-sm text-steel">{order.items.length} item{order.items.length > 1 ? "s" : ""}</p>
          {order.items.some((item) => item.update) && (
            <p className="mt-0.5 flex items-center gap-1 text-xs text-lime"><RefreshCw className="size-3" /> Update available</p>
          )}
        </div>
      ),
    },
    { key: "total", label: "Total", align: "right", render: (order) => <span className="num text-ink">{formatMoneyExact(order.total)}</span> },
    { key: "payment", label: "Payment", render: (order) => <StatusBadge status={order.paymentStatus} /> },
    { key: "status", label: "Order", render: (order) => <StatusBadge status={order.orderStatus} /> },
    { key: "actions", label: "Details", align: "right", render: (order) => <Button size="sm" variant="outline" onClick={() => open(order)}>View</Button> },
  ];

  return (
    <>
      <PageHeader title="My purchases" description="Every order you have placed. Open a paid order to download its files." />
      {error ? (
        <EmptyState title="Purchases could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable
            columns={columns}
            rows={data?.orders}
            loading={loading && !data}
            empty={<EmptyState icon={ShoppingBag} title="No purchases yet" text="Products you buy will appear here with their downloads." action={<Button render={<Link href="/products" />}>Explore products</Button>} />}
          />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={setPage} label="orders" />}
        </div>
      )}
      <OrderDialog order={selected} open={Boolean(selected)} onOpenChange={(value) => !value && setSelected(null)} onDownloaded={reload} />
    </>
  );
};

export default PurchasesView;
