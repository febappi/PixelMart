"use client";

import Image from "next/image";
import Link from "next/link";
import { BadgeDollarSign, FileBox, PackagePlus, Receipt, Star, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MonthlyBars } from "@/components/dashboard/Charts";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import StatTile, { StatGrid, StatTileSkeleton } from "@/components/dashboard/StatTile";
import EmptyState from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/useApi";
import { formatMoney, formatMoneyExact } from "@/lib/format";

const SellerOverview = () => {
  const { data, loading, error, reload } = useApi("/stats/seller");
  if (error) return <EmptyState title="Your dashboard could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />;
  const products = data?.products;

  return (
    <>
      <PageHeader
        title="Seller overview"
        description="Your products, sales and earnings. Earnings are after the 10% platform commission."
        action={<Button render={<Link href="/dashboard/seller/products/add" />}><PackagePlus data-icon="inline-start" /> Add product</Button>}
      />
      <StatGrid>
        {loading || !data ? (
          Array.from({ length: 4 }, (_, index) => <StatTileSkeleton key={index} />)
        ) : (
          <>
            <StatTile label="Total products" value={products.total} icon={FileBox} hint={`${products.approved} approved · ${products.pending} pending · ${products.rejected} rejected · ${products.archived} archived`} />
            <StatTile label="Total sales" value={data.totalSales} icon={Receipt} hint={`${formatMoney(data.grossSales)} gross`} />
            <StatTile label="Estimated earnings" value={formatMoneyExact(data.estimatedEarnings)} icon={Wallet} live hint="90% of gross sales" />
            <StatTile label="Average rating" value={data.reviewCount ? data.averageRating.toFixed(1) : "–"} unit={data.reviewCount ? "/5" : ""} icon={Star} hint={`${data.reviewCount} review${data.reviewCount === 1 ? "" : "s"}`} />
          </>
        )}
      </StatGrid>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Monthly earnings" description="Net earnings over the last six months. This month in lime.">
          {loading || !data ? <Skeleton className="h-[260px] w-full bg-paper-3" /> : <MonthlyBars data={data.monthly} dataKey="net" label="Earnings" money />}
        </Panel>
        <Panel title="Best sellers">
          {loading || !data ? (
            <Skeleton className="h-[260px] w-full bg-paper-3" />
          ) : data.bestSellers.length ? (
            <ol className="space-y-4">
              {data.bestSellers.map((product, index) => (
                <li key={product._id} className="flex items-center gap-3">
                  <span className="num w-5 text-sm text-steel">{index + 1}</span>
                  <span className="relative h-10 w-12 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                    <Image src={product.thumbnail} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${product._id}`} className="block truncate text-ink hover:text-lime">{product.name}</Link>
                    <p className="text-sm text-steel">{product.categoryName}</p>
                  </div>
                  <span className="num text-ink">{product.totalSales}<span className="u">sold</span></span>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState icon={BadgeDollarSign} title="No approved products yet" text="Approved products are ranked here by sales." className="py-10" />
          )}
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="Monthly sales" description="Products sold each month">
          {loading || !data ? <Skeleton className="h-[220px] w-full bg-paper-3" /> : <MonthlyBars data={data.monthly} dataKey="sales" label="Sales" height={220} />}
        </Panel>
      </div>
    </>
  );
};

export default SellerOverview;
