"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import OrderDialog from "@/components/buyer/OrderDialog";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDateTime, formatMoneyExact, orderNumber } from "@/lib/format";
import { toQuery } from "@/lib/query";

// Manage Orders: read-only. Orders become paid only through verified Stripe payments, never by hand.
const AdminOrdersView = () => {
  const [query, setQuery] = useState({ q: "", status: "", paymentStatus: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/orders/admin${toQuery({ ...query, limit: 10 })}`);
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
    { key: "buyer", label: "Buyer", render: (order) => <div><p className="text-ink">{order.buyerName}</p><p className="text-sm text-steel">{order.buyerEmail}</p></div> },
    { key: "items", label: "Products", mobileFull: true, render: (order) => <span className="line-clamp-1 max-w-xs text-ink-2">{order.items.map((item) => item.name).join(", ")}</span> },
    { key: "total", label: "Total", align: "right", render: (order) => <span className="num">{formatMoneyExact(order.total)}</span> },
    { key: "payment", label: "Payment", render: (order) => <StatusBadge status={order.paymentStatus} /> },
    { key: "status", label: "Order", render: (order) => <StatusBadge status={order.orderStatus} /> },
    { key: "date", label: "Date", render: (order) => <span className="num text-sm text-ink-2">{formatDateTime(order.createdAt)}</span> },
    { key: "view", label: "Details", align: "right", render: (order) => <Button size="sm" variant="outline" onClick={() => open(order)}>View</Button> },
  ];

  return (
    <>
      <PageHeader title="Orders" description="All orders on the platform. Payment status is set only by verified Stripe payments." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by order ID or buyer email"
        filters={[
          { label: "Order status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "Any order status" }, { value: "pending", label: "Pending" }, { value: "completed", label: "Completed" }, { value: "cancelled", label: "Cancelled" }] },
          { label: "Payment status", value: query.paymentStatus, onChange: (paymentStatus) => setQuery({ ...query, paymentStatus, page: 1 }), options: [{ value: "", label: "Any payment" }, { value: "paid", label: "Paid" }, { value: "pending", label: "Pending" }, { value: "failed", label: "Failed" }, { value: "cancelled", label: "Cancelled" }] },
        ]}
      />
      {error ? (
        <EmptyState title="Orders could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.orders} loading={loading && !data} empty={<EmptyState icon={ClipboardList} title="No orders found" text="Try another search or filter." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="orders" />}
        </div>
      )}
      <OrderDialog order={selected} open={Boolean(selected)} onOpenChange={(value) => !value && setSelected(null)} onChecked={() => { reload(); open(selected); }} admin />
    </>
  );
};

export default AdminOrdersView;
