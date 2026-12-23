"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Panel from "@/components/dashboard/Panel";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/shared/EmptyState";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { useApi } from "@/hooks/useApi";
import { initialsOf } from "@/lib/format";

// What buyers see: the seller's public profile and approved products
const PublicProfilePanel = ({ sellerId }) => {
  const { data, error, reload } = useApi(`/users/sellers/${sellerId}`, { auth: false });
  const name = data && (data.seller.storeName || data.seller.name);

  return (
    <Panel title="Your public profile" description="What buyers see, with your approved products." className="mt-6">
      {error ? (
        <EmptyState title="Public profile could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : !data ? (
        <Skeleton className="h-64 w-full bg-paper-3" />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
            <div className="flex min-w-0 items-center gap-4">
              <Avatar className="size-16 border border-rule-2">
                <AvatarImage src={data.seller.image || undefined} alt="" />
                <AvatarFallback className="bg-paper-3 text-lg">{initialsOf(name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xl text-ink">{name} {data.seller.isVerified && <VerifiedBadge />}</p>
                <p className="max-w-xl text-sm text-ink-2">{data.seller.bio || "Add a bio above to introduce yourself to buyers."}</p>
              </div>
            </div>
            <dl className="flex gap-8 md:ml-auto">
              <div><dt className="label">Products</dt><dd className="num text-2xl font-extralight">{data.stats.productCount}</dd></div>
              <div><dt className="label">Sales</dt><dd className="num text-2xl font-extralight">{data.stats.totalSales}</dd></div>
              <div><dt className="label">Rating</dt><dd className="num text-2xl font-extralight">{data.stats.avgRating ? data.stats.avgRating.toFixed(1) : "–"}</dd></div>
            </dl>
          </div>
          <h3 className="mt-8 mb-4 text-lg">Approved products</h3>
          {data.products.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {data.products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <EmptyState title="No approved products yet" text="Products appear here after an admin approves them." />
          )}
        </>
      )}
    </Panel>
  );
};

export default PublicProfilePanel;
