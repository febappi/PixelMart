import Image from "next/image";
import Link from "next/link";
import Price from "@/components/shared/Price";
import { Rating } from "@/components/shared/Stars";

// How this product's sales compare with the best seller's
const SalesBar = ({ sales, best }) => (
  <span className="block h-1 overflow-hidden rounded-full bg-paper-3" aria-hidden="true">
    <span className="block h-full rounded-full bg-lime" style={{ width: `${Math.max(6, (sales / best) * 100)}%` }} />
  </span>
);

// The same ranking for phones: one tappable row per product, nothing to scroll sideways
const TrendingList = ({ products, best }) => (
  <ol className="space-y-3 md:hidden">
    {products.map((product, index) => (
      <li key={product._id}>
        <Link href={`/products/${product._id}`} className="ticks flex items-center gap-3.5 bg-paper p-3">
          <span className="relative size-[4.75rem] shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
            <Image src={product.thumbnail} alt="" fill sizes="76px" className="object-cover" />
            <span className={`num absolute top-0 left-0 px-1.5 py-0.5 text-xs ${index === 0 ? "bg-lime text-lime-ink" : "bg-paper/85 text-ink"}`}>{index + 1}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-ink">{product.name}</span>
            <span className="block truncate text-sm text-steel">{product.categoryName}</span>
            <span className="mt-1.5 flex items-center justify-between gap-3">
              <span className="num text-sm text-ink-2">{product.totalSales} sale{product.totalSales === 1 ? "" : "s"}</span>
              <Price price={product.price} discountPrice={product.discountPrice} size="text-base" />
            </span>
            <span className="mt-1.5 block"><SalesBar sales={product.totalSales} best={best} /></span>
          </span>
        </Link>
      </li>
    ))}
  </ol>
);

// Trending as a sales log: ranked by real totalSales, the leader marked live
const TrendingLog = ({ products = [] }) => {
  const best = Math.max(1, ...products.map((product) => product.totalSales));
  return (
  <>
  <TrendingList products={products} best={best} />
  <div className="hidden overflow-x-auto md:block">
    <table className="w-full min-w-[640px] border-collapse text-left">
      <thead>
        <tr className="border-b border-rule-2 text-sm text-steel">
          <th scope="col" className="w-16 py-3 font-normal">Rank</th>
          <th scope="col" className="py-3 font-normal">Product</th>
          <th scope="col" className="py-3 font-normal">Category</th>
          <th scope="col" className="w-44 py-3 font-normal">Sales</th>
          <th scope="col" className="py-3 text-right font-normal">Rating</th>
          <th scope="col" className="py-3 text-right font-normal">Price</th>
        </tr>
      </thead>
      <tbody>
        {products.map((product, index) => (
          <tr key={product._id} className="group border-b border-rule transition-colors hover:bg-paper-2">
            <td className="num py-4 text-ink-2">
              <span className="inline-flex items-center gap-2">
                {index === 0 ? <span className="live-dot" aria-label="Top seller" /> : <span className="w-[7px]" />}
                {String(index + 1).padStart(2, "0")}
              </span>
            </td>
            <td className="py-4">
              <Link href={`/products/${product._id}`} className="flex items-center gap-3">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                  <Image src={product.thumbnail} alt="" fill sizes="44px" className="object-cover" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-ink group-hover:text-lime">{product.name}</span>
                  <span className="block truncate text-sm text-steel">by {product.sellerName}</span>
                </span>
              </Link>
            </td>
            <td className="py-4 text-ink-2">{product.categoryName}</td>
            <td className="py-4">
              <span className="flex items-center gap-3">
                <span className="num w-6 text-ink">{product.totalSales}</span>
                <span className="w-24"><SalesBar sales={product.totalSales} best={best} /></span>
              </span>
            </td>
            <td className="py-4 text-right">
              <Rating value={product.avgRating} count={product.reviewCount} />
            </td>
            <td className="py-4 text-right">
              <Price price={product.price} discountPrice={product.discountPrice} size="text-base" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
  </>
  );
};

export default TrendingLog;
