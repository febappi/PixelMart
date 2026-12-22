"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { formatDateTime, formatMoneyExact } from "@/lib/format";
import { toQuery } from "@/lib/query";

// Payments: transaction, order, buyer, gateway, amount, status and validation date. No card data is stored.
const AdminPaymentsView = () => {
  const [query, setQuery] = useState({ q: "", status: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/payments/admin${toQuery({ ...query, limit: 10 })}`);

  const columns = [
    { key: "tx", label: "Transaction ID", mobileFull: true, render: (payment) => <span className="num text-sm break-all text-ink">{payment.transactionId}</span> },
    { key: "order", label: "Order", render: (payment) => <span className="num text-ink-2">PM-{String(payment.orderId).slice(-8).toUpperCase()}</span> },
    { key: "buyer", label: "Buyer", render: (payment) => <div><p className="text-ink">{payment.buyerName}</p><p className="text-sm text-steel">{payment.buyerEmail}</p></div> },
    { key: "gateway", label: "Gateway", render: (payment) => <span className="capitalize text-ink-2">{payment.gateway}</span> },
    { key: "amount", label: "Amount", align: "right", render: (payment) => <span className="num">{formatMoneyExact(payment.amount)}</span> },
    { key: "status", label: "Status", render: (payment) => <StatusBadge status={payment.status} /> },
    { key: "validated", label: "Validated", render: (payment) => <span className="num text-sm text-ink-2">{formatDateTime(payment.validatedAt)}</span> },
  ];

  return (
    <>
      <PageHeader title="Payments" description="Payments confirmed by the server with Stripe. Card details never reach PixelMart." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by transaction ID"
        filters={[{ label: "Status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "Any status" }, { value: "succeeded", label: "Succeeded" }, { value: "failed", label: "Failed" }, { value: "refunded", label: "Refunded" }] }]}
      />
      {error ? (
        <EmptyState title="Payments could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.payments} loading={loading && !data} empty={<EmptyState icon={CreditCard} title="No payments found" text="Payments appear here once Stripe confirms them." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="payments" />}
        </div>
      )}
    </>
  );
};

export default AdminPaymentsView;
