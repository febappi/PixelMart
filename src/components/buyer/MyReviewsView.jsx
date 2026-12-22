"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MessageSquareText, PenLine } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PageHeader from "@/components/dashboard/PageHeader";
import Panel from "@/components/dashboard/Panel";
import ConfirmDialog from "@/components/reviews/ConfirmDialog";
import ReviewForm from "@/components/reviews/ReviewForm";
import EmptyState from "@/components/shared/EmptyState";
import { Stars } from "@/components/shared/Stars";
import StatusBadge from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/useApi";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";

// My Reviews: write reviews for purchased products, and update or delete your own
const MyReviewsView = () => {
  const mine = useApi("/reviews/mine");
  const pending = useApi("/reviews/pending");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const refresh = () => {
    mine.reload();
    pending.reload();
  };

  const remove = async () => {
    setBusy(true);
    try {
      const data = await apiFetch(`/reviews/${deleting._id}`, { method: "DELETE", auth: true });
      toast.success(data.message);
      setDeleting(null);
      refresh();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="My reviews" description="Review products you bought, and keep your reviews up to date." />

      {pending.data?.length > 0 && (
        <Panel title="Waiting for your review" description="Products you bought but have not reviewed" className="mb-8">
          <ul className="grid gap-3 md:grid-cols-2">
            {pending.data.map((item) => (
              <li key={String(item.productId)} className="flex items-center gap-3 rounded-[4px] border border-rule p-3">
                <span className="relative size-12 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                  {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="48px" className="object-cover" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-ink">{item.name}</p>
                  <p className="text-sm text-steel">Bought {formatDate(item.paidAt)}</p>
                </div>
                <Button size="sm" onClick={() => setEditing({ productId: item.productId, name: item.name })}>
                  <PenLine data-icon="inline-start" /> Review
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel title="Your reviews">
        {mine.loading && !mine.data ? (
          <div className="space-y-3">{Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-24 w-full bg-paper-3" />)}</div>
        ) : mine.error ? (
          <EmptyState title="Reviews could not be loaded" text={mine.error.message} action={<Button variant="outline" onClick={mine.reload}>Try again</Button>} />
        ) : !mine.data?.length ? (
          <EmptyState icon={MessageSquareText} title="No reviews yet" text="After you buy a product, you can rate it here." className="py-10" />
        ) : (
          <ul className="divide-y divide-rule">
            {mine.data.map((review) => (
              <li key={review._id} className="flex flex-col gap-3 py-5 first:pt-0 last:pb-0 md:flex-row md:items-start">
                <span className="relative size-14 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                  {review.productThumbnail && <Image src={review.productThumbnail} alt="" fill sizes="56px" className="object-cover" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/products/${review.productId}`} className="text-ink hover:text-lime">{review.productName}</Link>
                    {review.status === "removed" && <StatusBadge status="removed" />}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Stars value={review.rating} />
                    <span className="num text-sm text-steel">{formatDate(review.updatedAt || review.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-ink-2">{review.comment}</p>
                  {review.status === "removed" && review.moderationReason && <p className="mt-1 text-sm text-danger">Removed by a moderator: {review.moderationReason}</p>}
                </div>
                {review.status !== "removed" && (
                  <div className="flex shrink-0 gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing({ productId: review.productId, name: review.productName, review })}>Edit</Button>
                    <Button size="sm" variant="ghost" className="text-danger" onClick={() => setDeleting(review)}>Delete</Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Dialog open={Boolean(editing)} onOpenChange={(value) => !value && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing?.review ? "Edit your review" : "Review"} {editing?.name}</DialogTitle>
          </DialogHeader>
          {editing && (
            <ReviewForm
              productId={String(editing.productId)}
              review={editing.review}
              onSaved={() => {
                setEditing(null);
                refresh();
              }}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(value) => !value && setDeleting(null)}
        title="Delete this review?"
        description="The rating and comment will be removed from the product."
        confirmLabel="Delete review"
        onConfirm={remove}
        busy={busy}
      />
    </>
  );
};

export default MyReviewsView;
