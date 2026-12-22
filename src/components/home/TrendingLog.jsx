import Image from "next/image";
import Link from "next/link";
import Price from "@/components/shared/Price";
import { Rating } from "@/components/shared/Stars";

// Trending as a sales log: ranked by real totalSales, the leader marked live
const TrendingLog = ({ products = [] }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[640px] border-collapse text-left">
      <thead>
        <tr className="border-b border-rule-2 text-sm text-steel">
          <th scope="col" className="w-16 py-3 font-normal">Rank</th>
          <th scope="col" className="py-3 font-normal">Product</th>
          <th scope="col" className="py-3 font-normal">Category</th>
          <th scope="col" className="py-3 text-right font-normal">Sales</th>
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
            <td className="num py-4 text-right text-ink">{product.totalSales}</td>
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
);

export default TrendingLog;
