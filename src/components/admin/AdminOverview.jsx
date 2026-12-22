"use client";

import Link from "next/link";
import { ClipboardList, DollarSign, FileBox, Store, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CategoryRing, MonthlyBars, MonthlyLine } from "@/components/dashboard/Charts";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import StatTile, { StatGrid, StatTileSkeleton } from "@/components/dashboard/StatTile";
import EmptyState from "@/components/shared/EmptyState";
import { useApi } from "@/hooks/useApi";
import { formatMoneyExact } from "@/lib/format";

const AdminOverview = () => {
  const { data, loading, error, reload } = useApi("/stats/admin");
  if (error) return <EmptyState title="The admin overview could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />;
  const chart = (node, height = 260) => (loading || !data ? <Skeleton className="w-full bg-paper-3" style={{ height }} /> : node);

  return (
    <>
      <PageHeader title="Admin overview" description="Platform totals from paid orders and approved listings." />
      <StatGrid>
        {loading || !data ? (
          Array.from({ length: 4 }, (_, index) => <StatTileSkeleton key={index} />)
        ) : (
          <>
            <StatTile label="Users" value={data.totalUsers} icon={Users} hint={`${data.totalBuyers} buyers · ${data.totalSellers} sellers · ${data.totalAdmins} admins`} />
            <StatTile label="Products" value={data.totalProducts} icon={FileBox} hint={`${data.pendingProducts} waiting for review`} />
            <StatTile label="Orders" value={data.totalOrders} icon={ClipboardList} hint={`${data.paidOrders} paid`} />
            <StatTile label="Gross revenue" value={formatMoneyExact(data.grossRevenue)} icon={DollarSign} live hint={`${formatMoneyExact(data.platformCommission)} platform commission`} />
          </>
        )}
      </StatGrid>

      {data && (data.pendingProducts > 0 || data.pendingApplications > 0) && (
        <div className="mt-6 flex flex-wrap gap-3">
          {data.pendingProducts > 0 && (
            <Button variant="outline" render={<Link href="/dashboard/admin/products?status=pending" />}>
              <FileBox data-icon="inline-start" /> {data.pendingProducts} product{data.pendingProducts > 1 ? "s" : ""} to review
            </Button>
          )}
          {data.pendingApplications > 0 && (
            <Button variant="outline" render={<Link href="/dashboard/admin/sellers" />}>
              <Store data-icon="inline-start" /> {data.pendingApplications} seller application{data.pendingApplications > 1 ? "s" : ""}
            </Button>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel title="Monthly revenue" description="Paid orders, last six months. This month in lime.">
          {chart(<MonthlyBars data={data?.monthly} dataKey="revenue" label="Revenue" money />)}
        </Panel>
        <Panel title="New registrations" description="Accounts created each month">
          {chart(<MonthlyLine data={data?.registrations} dataKey="users" label="New users" />)}
        </Panel>
        <Panel title="Products by category" description="Approved listings">
          {chart(<CategoryRing data={(data?.categories || []).map((item) => ({ name: item.category, count: item.count }))} />, 240)}
        </Panel>
        <Panel title="Monthly orders" description="Paid orders per month">
          {chart(<MonthlyBars data={data?.monthly} dataKey="orders" label="Orders" height={240} />, 240)}
        </Panel>
      </div>
    </>
  );
};

export default AdminOverview;
