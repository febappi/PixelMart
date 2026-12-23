import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Price from "@/components/shared/Price";
import { Rating } from "@/components/shared/Stars";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";

// A product as a spec sheet: framed preview, then one measured row, then the price.
// Every card has the same width, image ratio and height.
const ProductCard = ({ product, className, priority = false }) => {
  const size = formatFileSize(product.fileSize);
  return (
    <article className={cn("card-lift spot ticks group flex h-full flex-col bg-paper-2/60 p-3", className)}>
      <Link href={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden rounded-[3px] bg-paper-3" tabIndex={-1} aria-hidden="true">
        <Image
          src={product.thumbnail}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 1280px) 380px, (min-width: 768px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="num absolute top-2.5 left-2.5 rounded-full bg-paper/85 px-2.5 py-1 text-xs text-ink backdrop-blur">
          {product.fileType}
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1.5">
        <p className="label">{product.categoryName}</p>
        <h3 className="mt-1.5 line-clamp-2 min-h-[2.6em] text-[1.18rem] leading-snug tracking-[-0.02em]">
          <Link href={`/products/${product._id}`} className="hover:text-lime">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-1 text-sm text-steel">
          <span className="truncate">by <span className="text-ink-2">{product.sellerName}</span></span>
          {product.sellerVerified && <VerifiedBadge />}
        </p>

        <dl className="mt-4 grid grid-cols-3 border-y border-rule py-2.5 text-sm">
          <div>
            <dt className="sr-only">File type</dt>
            <dd className="num text-ink-2">{product.fileType}</dd>
          </div>
          <div className="border-x border-rule text-center">
            <dt className="sr-only">File size</dt>
            <dd className="num text-ink-2">
              {size.value}
              <span className="u">{size.unit}</span>
            </dd>
          </div>
          <div className="text-right">
            <dt className="sr-only">Rating</dt>
            <dd>
              <Rating value={product.avgRating} count={product.reviewCount} />
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Price price={product.price} discountPrice={product.discountPrice} />
          <Link
            href={`/products/${product._id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rule-2 px-3.5 text-sm text-ink transition-colors hover:border-lime hover:text-lime"
          >
            View details
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
