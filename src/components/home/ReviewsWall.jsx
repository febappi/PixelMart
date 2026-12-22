import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initialsOf } from "@/components/layout/Navbar";
import Reveal from "@/components/shared/Reveal";
import { Stars } from "@/components/shared/Stars";
import { formatDate } from "@/lib/format";

// Real reviews from verified buyers, each tied to its product
const ReviewsWall = ({ reviews = [] }) => (
  <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
    {reviews.map((review, index) => (
      <Reveal as="li" key={review._id} delay={index * 0.05} className="ticks flex h-full flex-col bg-paper-2/60 p-6">
        <Stars value={review.rating} />
        <p className="mt-4 flex-1 text-ink">{review.comment}</p>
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
      </Reveal>
    ))}
  </ul>
);

export default ReviewsWall;
