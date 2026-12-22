"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, FileBox, MessageSquareText, ShoppingBag, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import StatTile, { StatGrid, StatTileSkeleton } from "@/components/dashboard/StatTile";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { formatDate, formatMoneyExact, orderNumber, timeAgo } from "@/lib/format";
import DownloadButton from "./DownloadButton";

const BuyerOverview = () => {
  const { data, loading, error, reload } = useApi("/stats/buyer");
  const pending = useApi("/reviews/pending");

  if (error) return <EmptyState title="Your dashboard could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />;

  return (
    <>
      <PageHeader
        title="Overview"
        description="Your purchases, downloads and reviews at a glance."
        action={<Button render={<Link href="/products" />}>Explore products <ArrowRight data-icon="inline-end" /></Button>}
      />

      <StatGrid>
        {loading || !data ? (
          Array.from({ length: 4 }, (_, index) => <StatTileSkeleton key={index} />)
        ) : (
          <>
            <StatTile label="Total purchases" value={data.totalPurchases} icon={ShoppingBag} hint="Paid orders" />
            <StatTile label="Total spent" value={formatMoneyExact(data.totalSpent)} icon={Wallet} />
            <StatTile label="Downloadable products" value={data.downloadableProducts} icon={FileBox} live hint="Ready in My purchases" />
            <StatTile label="Reviews written" value={data.totalReviews} icon={MessageSquareText} />
          </>
        )}
      </StatGrid>

      {pending.data?.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-lime/30 bg-lime/5 px-5 py-4">
          <p className="text-ink">
            You have {pending.data.length} purchased product{pending.data.length > 1 ? "s" : ""} waiting for a review.
          </p>
          <Button size="sm" variant="outline" render={<Link href="/dashboard/buyer/reviews" />}>Write a review</Button>
        </div>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title="Recent purchases" action={<Button size="sm" variant="ghost" render={<Link href="/dashboard/buyer/purchases" />}>View all</Button>}>
          <DataTable
            loading={loading}
            rows={data?.recentOrders}
            skeletonRows={3}
            columns={[
              { key: "id", label: "Order", render: (order) => <span className="num">{orderNumber(order)}</span> },
              { key: "items", label: "Products", mobileFull: true, render: (order) => <span className="line-clamp-1 text-ink-2">{order.items.map((item) => item.name).join(", ")}</span> },
              { key: "date", label: "Paid", render: (order) => <span className="num text-ink-2">{formatDate(order.paidAt)}</span> },
              { key: "total", label: "Total", align: "right", render: (order) => <span className="num">{formatMoneyExact(order.total)}</span> },
              { key: "status", label: "Status", render: (order) => <StatusBadge status={order.paymentStatus} /> },
            ]}
            empty={<EmptyState icon={ShoppingBag} title="No purchases yet" text="Your paid orders will show up here." className="py-10" />}
          />
        </Panel>

        <Panel title="Recently downloaded">
          {loading ? null : data?.recentDownloads?.length ? (
            <ul className="space-y-4">
              {data.recentDownloads.map((item) => (
                <li key={String(item.productId)} className="flex items-center gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                    {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="44px" className="object-cover" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.productId}`} className="block truncate text-ink hover:text-lime">{item.name}</Link>
                    <p className="text-sm text-steel">{item.fileType} · {timeAgo(item.lastDownloadedAt)}</p>
                  </div>
                  <DownloadButton productId={item.productId} onDone={reload} variant="ghost" label="Again" />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Download} title="No downloads yet" text="Files you download appear here for quick access." className="py-10" />
          )}
        </Panel>
      </div>
    </>
  );
};

export default BuyerOverview;
