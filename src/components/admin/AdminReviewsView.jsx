"use client";

import Link from "next/link";
import { useState } from "react";
import { MessageSquareText, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/dashboard/DataTable";
import PageHeader from "@/components/dashboard/PageHeader";
import TableToolbar from "@/components/dashboard/TableToolbar";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import { Stars } from "@/components/shared/Stars";
import StatusBadge from "@/components/shared/StatusBadge";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { toQuery } from "@/lib/query";
import ReasonDialog from "./ReasonDialog";

// Moderate Reviews: remove inappropriate reviews with a recorded reason
const AdminReviewsView = () => {
  const [query, setQuery] = useState({ q: "", status: "", rating: "", page: 1 });
  const { data, loading, error, reload } = useApi(`/reviews/admin${toQuery({ ...query, limit: 10 })}`);
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const remove = async (reason) => {
    setBusy(true);
    try {
      const result = await apiFetch(`/reviews/${removing._id}/remove`, { method: "PATCH", auth: true, body: { reason } });
      toast.success(result.message);
      setRemoving(null);
      reload();
    } catch (requestError) {
      toast.error(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const columns = [
    { key: "product", label: "Product", render: (review) => <Link href={`/products/${review.productId}`} className="line-clamp-1 max-w-[200px] text-ink hover:text-lime">{review.productName}</Link> },
    { key: "buyer", label: "Buyer", render: (review) => <span className="text-ink-2">{review.buyerName}</span> },
    { key: "rating", label: "Rating", render: (review) => <Stars value={review.rating} /> },
    {
      key: "comment",
      label: "Comment",
      mobileFull: true,
      render: (review) => (
        <div className="max-w-md">
          <p className="text-ink-2">{review.comment}</p>
          {review.moderationReason && <p className="mt-1 text-xs text-danger">Removed by {review.removedBy}: {review.moderationReason}</p>}
        </div>
      ),
    },
    { key: "date", label: "Date", render: (review) => <span className="num text-ink-2">{formatDate(review.createdAt)}</span> },
    { key: "status", label: "Status", render: (review) => <StatusBadge status={review.status} /> },
    {
      key: "actions",
      label: "Moderate",
      align: "right",
      render: (review) =>
        review.status === "active" ? (
          <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRemoving(review)}><Trash2 data-icon="inline-start" /> Remove</Button>
        ) : (
          <span className="text-sm text-steel">Removed</span>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Reviews" description="Remove reviews that break the rules. Removed reviews stay on record with the reason." />
      <TableToolbar
        search={query.q}
        onSearch={(q) => setQuery({ ...query, q, page: 1 })}
        placeholder="Search by product, buyer or comment"
        filters={[
          { label: "Status", value: query.status, onChange: (status) => setQuery({ ...query, status, page: 1 }), options: [{ value: "", label: "Any status" }, { value: "active", label: "Active" }, { value: "removed", label: "Removed" }] },
          { label: "Rating", value: query.rating, onChange: (rating) => setQuery({ ...query, rating, page: 1 }), options: [{ value: "", label: "Any rating" }, ...[5, 4, 3, 2, 1].map((value) => ({ value: String(value), label: `${value} star${value > 1 ? "s" : ""}` }))] },
        ]}
      />
      {error ? (
        <EmptyState title="Reviews could not be loaded" text={error.message} action={<Button variant="outline" onClick={reload}>Try again</Button>} />
      ) : (
        <div className="space-y-6">
          <DataTable columns={columns} rows={data?.reviews} loading={loading && !data} empty={<EmptyState icon={MessageSquareText} title="No reviews found" text="Try another search or filter." />} />
          {data && <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(page) => setQuery({ ...query, page })} label="reviews" />}
        </div>
      )}
      <ReasonDialog open={Boolean(removing)} onOpenChange={(value) => !value && setRemoving(null)} title="Remove this review?" description="It disappears from the product page and the product's rating is recalculated." confirmLabel="Remove review" onConfirm={remove} busy={busy} />
    </>
  );
};

export default AdminReviewsView;
