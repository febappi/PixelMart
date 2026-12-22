"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GitCompareArrows, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/shared/EmptyState";
import Price from "@/components/shared/Price";
import { Rating } from "@/components/shared/Stars";
import { MAX_COMPARE, useCompare } from "@/hooks/useCompare";
import { apiFetch } from "@/lib/api";
import { formatDate, formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";

// Side-by-side comparison of up to 3 products; the best value in a row is marked in lime
const CompareView = () => {
  const { ids, remove, clear } = useCompare();
  const key = ids.join(",");
  const [result, setResult] = useState({ key: null, products: [] });

  useEffect(() => {
    if (!key) return undefined;
    let cancelled = false;
    apiFetch(`/products/compare?ids=${key}`)
      .then((products) => !cancelled && setResult({ key, products }))
      .catch(() => !cancelled && setResult({ key, products: [] }));
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (!ids.length) {
    return <EmptyState icon={GitCompareArrows} title="Nothing to compare yet" text={`Press Compare on up to ${MAX_COMPARE} product pages, then come back here.`} action={<Button render={<Link href="/products" />}>Explore products</Button>} />;
  }
  const loading = result.key !== key;
  const products = result.products;
  const lowest = Math.min(...products.map((product) => product.finalPrice ?? product.discountPrice ?? product.price));
  const bestRating = Math.max(...products.map((product) => product.avgRating || 0));

  const rows = [
    { label: "Price", render: (product) => <Price price={product.price} discountPrice={product.discountPrice} size="text-base" />, best: (product) => (product.finalPrice ?? product.price) === lowest && products.length > 1 },
    { label: "Rating", render: (product) => <Rating value={product.avgRating} count={product.reviewCount} />, best: (product) => product.avgRating > 0 && product.avgRating === bestRating && products.length > 1 },
    { label: "Category", render: (product) => product.categoryName },
    { label: "Format", render: (product) => <span className="num">{product.fileType}</span> },
    { label: "File size", render: (product) => { const size = formatFileSize(product.fileSize); return <span className="num">{size.value}<span className="u">{size.unit}</span></span>; } },
    { label: "Sales", render: (product) => <span className="num">{product.totalSales}</span> },
    { label: "Seller", render: (product) => <Link href={`/sellers/${product.sellerId}`} className="hover:text-lime">{product.sellerName}</Link> },
    { label: "Last updated", render: (product) => <span className="num">{formatDate(product.lastUpdatedAt || product.updatedAt)}</span> },
    { label: "Tags", render: (product) => <span className="text-sm text-ink-2">{product.tags?.map((tag) => `#${tag}`).join(" ")}</span> },
  ];

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <Button variant="ghost" size="sm" onClick={clear}>Clear comparison</Button>
      </div>
      {loading ? (
        <Skeleton className="h-96 w-full bg-paper-3" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="w-40 align-bottom font-normal text-steel">Product</th>
                {products.map((product) => (
                  <th key={product._id} scope="col" className="px-3 pb-4 align-top font-normal">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-paper-3">
                      <Image src={product.thumbnail} alt="" fill sizes="300px" className="object-cover" />
                      <button type="button" onClick={() => remove(product._id)} className="absolute top-2 right-2 rounded-full bg-paper/85 p-1.5 text-ink hover:text-danger" aria-label={`Remove ${product.name} from comparison`}>
                        <X className="size-4" />
                      </button>
                    </div>
                    <Link href={`/products/${product._id}`} className="mt-3 line-clamp-2 block text-ink hover:text-lime">{product.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-rule">
                  <th scope="row" className="py-3.5 font-normal text-ink-2">{row.label}</th>
                  {products.map((product) => (
                    <td key={product._id} className={cn("px-3 py-3.5 text-ink", row.best?.(product) && "text-lime")}>
                      {row.render(product)}
                      {row.best?.(product) && <span className="ml-2 text-xs text-lime">best</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CompareView;
