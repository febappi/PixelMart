import Link from "next/link";
import { BadgeCheck, Quote } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import SnapCarousel from "@/components/shared/SnapCarousel";
import { Stars } from "@/components/shared/Stars";
import { formatDate, initialsOf } from "@/lib/format";

// Real reviews from verified buyers, each tied to its product. One swipeable row on every screen.
const ReviewsWall = ({ reviews = [] }) => (
  <SnapCarousel label="Customer reviews">
    {reviews.map((review) => (
      <article key={review._id} className="spot ticks flex h-full flex-col bg-paper p-6 md:p-7">
        <div className="flex items-start justify-between gap-4">
          <Quote className="size-8 fill-lime text-lime" aria-hidden="true" />
          <Stars value={review.rating} />
        </div>
        <p className="mt-5 flex-1 text-lg leading-relaxed text-ink">{review.comment}</p>
        <div className="mt-6 flex items-center gap-3 border-t border-rule pt-4">
          <Avatar className="size-9">
            <AvatarImage src={review.buyerImage || undefined} alt="" />
            <AvatarFallback className="bg-paper-3 text-xs">{initialsOf(review.buyerName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[0.95rem] text-ink">
              {review.buyerName}
              <BadgeCheck className="size-4 text-lime" aria-label="Verified purchase" />
            </p>
            <p className="truncate text-sm text-steel">
              on{" "}
              <Link href={`/products/${review.productId}`} className="text-ink-2 hover:text-lime">
                {review.productName}
              </Link>
              , {formatDate(review.createdAt)}
            </p>
          </div>
        </div>
      </article>
    ))}
  </SnapCarousel>
);

export default ReviewsWall;
