"use client";

import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthlyBars } from "@/components/dashboard/Charts";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import StatTile, { StatGrid, StatTileSkeleton } from "@/components/dashboard/StatTile";
import EmptyState from "@/components/shared/EmptyState";
import { useApi } from "@/hooks/useApi";
import { formatDate, formatMoneyExact } from "@/lib/format";

// Earnings: gross sales, the 10% commission and the 90% net, by month and per sale
const EarningsView = () => {
  const { data, loading, error, reload } = useApi("/orders/seller/earnings");
  if (error) return <EmptyState title="Earnings could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />;

  return (
    <>
      <PageHeader title="Earnings" description="Net earnings are 90% of each sale. The other 10% is PixelMart's commission." />
      <StatGrid>
        {loading || !data ? (
          Array.from({ length: 4 }, (_, index) => <StatTileSkeleton key={index} />)
        ) : (
          <>
            <StatTile label="Gross sales" value={formatMoneyExact(data.totals.gross)} />
            <StatTile label="Platform commission" value={formatMoneyExact(data.totals.commission)} hint="10% of gross" />
            <StatTile label="Net earnings" value={formatMoneyExact(data.totals.net)} icon={Wallet} live hint="90% of gross" />
            <StatTile label="Products sold" value={data.totals.sales} />
          </>
        )}
      </StatGrid>

      <Panel title="Monthly net earnings" description="Last 12 months" className="mt-8">
        {loading || !data ? <Skeleton className="h-[280px] w-full bg-paper-3" /> : <MonthlyBars data={data.monthly} dataKey="net" label="Net earnings" money height={280} />}
      </Panel>

      <Panel title="Earnings history" description="Your 50 most recent sales" className="mt-6">
        <DataTable
          loading={loading}
          rows={data?.history}
          rowKey={(row) => `${row.orderNumber}-${row.product}`}
          columns={[
            { key: "order", label: "Order ID", render: (row) => <span className="num">{row.orderNumber}</span> },
            { key: "product", label: "Product", mobileFull: true, render: (row) => <span className="line-clamp-1">{row.product}</span> },
            { key: "date", label: "Date", render: (row) => <span className="num text-ink-2">{formatDate(row.paidAt)}</span> },
            { key: "gross", label: "Gross", align: "right", render: (row) => <span className="num">{formatMoneyExact(row.gross)}</span> },
            { key: "commission", label: "Commission", align: "right", render: (row) => <span className="num text-steel">−{formatMoneyExact(row.commission)}</span> },
            { key: "net", label: "Net", align: "right", render: (row) => <span className="num text-lime">{formatMoneyExact(row.net)}</span> },
          ]}
          empty={<EmptyState icon={Wallet} title="No earnings yet" text="Your first sale will appear here." className="py-10" />}
        />
      </Panel>
    </>
  );
};

export default EarningsView;
