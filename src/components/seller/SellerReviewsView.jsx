"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import { Stars } from "@/components/shared/Stars";
import { useApi } from "@/hooks/useApi";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";

const ratingOptions = [{ value: "", label: "All ratings" }, ...[5, 4, 3, 2, 1].map((value) => ({ value: String(value), label: `${value} star${value > 1 ? "s" : ""}` }))];

// Reviews of the seller's products, read-only, filterable by product and rating
const SellerReviewsView = () => {
  const [query, setQuery] = useState({ productId: "", rating: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/reviews/seller${toQuery({ ...query, limit: 10 })}`);
  const products = useApi("/products/seller/mine?limit=50");

  return (
    <>
      <PageHeader title="Reviews" description="What buyers say about your products. Reviews can only be changed by the buyer who wrote them." />
      <TableToolbar
        filters={[
          { label: "Product", value: query.productId, onChange: (productId) => setQuery({ ...query, productId, page: 1 }), options: [{ value: "", label: "All products" }, ...(products.data?.products || []).map((product) => ({ value: product._id, label: product.name }))] },
          { label: "Rating", value: query.rating, onChange: (rating) => setQuery({ ...query, rating, page: 1 }), options: ratingOptions },
        ]}
      />
      {error ? (
        <EmptyState title="Reviews could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable
            loading={loading && !data}
            rows={data?.reviews}
            columns={[
              { key: "product", label: "Product", render: (review) => <Link href={`/products/${review.productId}`} className="line-clamp-1 text-ink hover:text-lime">{review.productName}</Link> },
              { key: "buyer", label: "Buyer", render: (review) => <span className="text-ink-2">{review.buyerName}</span> },
              { key: "rating", label: "Rating", render: (review) => <Stars value={review.rating} /> },
              { key: "comment", label: "Comment", mobileFull: true, render: (review) => <p className="max-w-md text-ink-2">{review.comment}</p> },
              { key: "date", label: "Date", render: (review) => <span className="num text-ink-2">{formatDate(review.createdAt)}</span> },
            ]}
            empty={<EmptyState icon={MessageSquareText} title="No reviews found" text={query.productId || query.rating ? "Try other filters." : "Reviews from verified buyers will appear here."} />}
          />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="reviews" />}
        </div>
      )}
    </>
  );
};

export default SellerReviewsView;
