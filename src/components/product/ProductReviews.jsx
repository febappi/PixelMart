"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, MessageSquareText } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/reviews/ConfirmDialog";
import ReviewForm from "@/components/reviews/ReviewForm";
import EmptyState from "@/components/shared/EmptyState";
import { Stars } from "@/components/shared/Stars";
import { apiFetch } from "@/lib/api";
import { formatDate, initialsOf } from "@/lib/format";

const reasons = {
  own_product: "Sellers cannot review their own products.",
  not_purchased: "Only buyers who purchased this product can review it.",
};

// Rating breakdown bars: one row per star level, filled by real review counts
const Breakdown = ({ reviews, avg }) => {
  const counts = [5, 4, 3, 2, 1].map((star) => ({ star, count: reviews.filter((review) => review.rating === star).length }));
  const max = Math.max(1, ...counts.map((item) => item.count));
  return (
    <div className="ticks bg-paper-2/60 p-6">
      <p className="num text-[3.2rem] leading-none font-extralight text-ink">{reviews.length ? Number(avg).toFixed(1) : "–"}</p>
      <Stars value={avg} className="mt-2" />
      <p className="num mt-1 text-sm text-steel">{reviews.length} verified review{reviews.length === 1 ? "" : "s"}</p>
      <ul className="mt-5 space-y-1.5">
        {counts.map(({ star, count }) => (
          <li key={star} className="num flex items-center gap-3 text-sm text-ink-2">
            <span className="w-3">{star}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-paper-3">
              <span className="block h-full rounded-full bg-ink-2" style={{ width: `${(count / max) * 100}%` }} />
            </span>
            <span className="w-6 text-right text-steel">{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ProductReviews = ({ productId, initialReviews = [], avgRating = 0, user }) => {
  const router = useRouter();
  const [reviews, setReviews] = useState(initialReviews);
  const [eligibility, setEligibility] = useState(null);
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const refresh = useCallback(async () => {
    const [list, status] = await Promise.all([
      apiFetch(`/reviews/product/${productId}`),
      user ? apiFetch(`/reviews/eligibility/${productId}`, { auth: true }).catch(() => null) : null,
    ]);
    setReviews(list);
    setEligibility(status);
  }, [productId, user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    apiFetch(`/reviews/eligibility/${productId}`, { auth: true })
      .then((status) => !cancelled && setEligibility(status))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [productId, user]);

  const afterSave = async () => {
    setEditing(false);
    await refresh().catch(() => {});
    router.refresh();
  };

  const remove = async () => {
    setDeleting(true);
    try {
      const data = await apiFetch(`/reviews/${eligibility.review._id}`, { method: "DELETE", auth: true });
      toast.success(data.message);
      setConfirm(false);
      await afterSave();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleting(false);
    }
  };

  const myReview = eligibility?.review;
  const avg = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : avgRating;

  return (
    <div className="grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div className="space-y-5">
        <Breakdown reviews={reviews} avg={avg} />
        {!user ? (
          <p className="text-sm text-ink-2">
            <Link href={`/login?redirect=${encodeURIComponent(`/products/${productId}`)}`} className="text-lime hover:underline">Log in</Link> to review a product you bought.
          </p>
        ) : eligibility && !eligibility.canReview && !myReview && reasons[eligibility.reason] ? (
          <p className="text-sm text-steel">{reasons[eligibility.reason]}</p>
        ) : null}
      </div>

      <div className="space-y-6">
        {eligibility?.canReview && (
          <div className="ticks bg-paper-2/60 p-6">
            <h3 className="text-xl">Review this product</h3>
            <p className="mt-1 text-sm text-steel">You bought it, so your review will be marked as verified.</p>
            <div className="mt-5">
              <ReviewForm productId={productId} onSaved={afterSave} />
            </div>
          </div>
        )}

        {myReview && myReview.status !== "removed" && (
          <div className="ticks ticks-lime bg-paper-2/60 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl">Your review</h3>
              {!editing && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
                  <Button variant="ghost" size="sm" className="text-danger" onClick={() => setConfirm(true)}>Delete</Button>
                </div>
              )}
            </div>
            <div className="mt-4">
              {editing ? (
                <ReviewForm productId={productId} review={myReview} onSaved={afterSave} onCancel={() => setEditing(false)} />
              ) : (
                <>
                  <Stars value={myReview.rating} />
                  <p className="mt-2 text-ink">{myReview.comment}</p>
                </>
              )}
            </div>
          </div>
        )}
        {myReview?.status === "removed" && (
          <p className="text-sm text-danger">Your review was removed by a moderator{myReview.moderationReason ? `: ${myReview.moderationReason}` : "."}</p>
        )}

        {reviews.length === 0 ? (
          <EmptyState icon={MessageSquareText} title="No reviews yet" text="Reviews appear here once buyers have used the product." />
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {reviews.map((review) => (
              <li key={review._id} className="py-6">
                <div className="flex items-center gap-3">
                  <Avatar className="size-9">
                    <AvatarImage src={review.buyerImage || undefined} alt="" />
                    <AvatarFallback className="bg-paper-3 text-xs">{initialsOf(review.buyerName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="flex items-center gap-1.5 text-ink">
                      {review.buyerName}
                      <span className="inline-flex items-center gap-1 text-xs text-lime">
                        <BadgeCheck className="size-3.5" /> Verified purchase
                      </span>
                    </p>
                    <p className="num text-sm text-steel">{formatDate(review.createdAt)}</p>
                  </div>
                  <Stars value={review.rating} className="ml-auto" />
                </div>
                <p className="mt-3 text-ink-2">{review.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete your review?"
        description="Your rating and comment will be removed from this product. You can write a new one later."
        confirmLabel="Delete review"
        onConfirm={remove}
        busy={deleting}
      />
    </div>
  );
};

export default ProductReviews;
