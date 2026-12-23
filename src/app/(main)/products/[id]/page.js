import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, RefreshCw } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import InspectionReport from "@/components/product/InspectionReport";
import ProductGallery from "@/components/product/ProductGallery";
import ProductReviews from "@/components/product/ProductReviews";
import PurchasePanel from "@/components/product/PurchasePanel";
import ProductCard from "@/components/products/ProductCard";
import { Rating } from "@/components/shared/Stars";
import StatusBadge from "@/components/shared/StatusBadge";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { formatDate, initialsOf } from "@/lib/format";
import { getSessionUser } from "@/lib/session";
import { publicFetch, serverFetch } from "@/lib/server-api";

const loadProduct = async (id, user) => (user ? serverFetch(`/products/${id}`) : publicFetch(`/products/${id}`, { revalidate: 0 }));

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await publicFetch(`/products/${id}`, { revalidate: 60 });
  return product ? { title: product.name, description: product.shortDescription } : { title: "Product" };
}

export default async function ProductDetailsPage({ params }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const user = await getSessionUser();
  const [product, reviews, similar] = await Promise.all([
    loadProduct(id, user),
    publicFetch(`/reviews/product/${id}`, { revalidate: 0 }),
    publicFetch(`/ai/similar/${id}`, { revalidate: 120 }),
  ]);
  if (!product) notFound();

  const images = [product.thumbnail, ...(product.previewImages || [])].filter(Boolean);
  const showUpdate = product.updateNote && product.lastUpdatedAt;

  return (
    <article className="pb-24">
      <div className="shell py-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-steel">
          <Link href="/products" className="hover:text-ink">Explore</Link>
          <ChevronRight className="size-3.5" />
          <Link href={`/products?category=${product.category}`} className="hover:text-ink">{product.categoryName}</Link>
          <ChevronRight className="size-3.5" />
          <span className="truncate text-ink-2">{product.name}</span>
        </nav>
      </div>

      {product.status !== "approved" && (
        <div className="shell mb-6">
          <div className="flex flex-wrap items-center gap-3 rounded-[4px] border border-warn/40 bg-warn/5 px-4 py-3 text-sm text-ink-2">
            <StatusBadge status={product.status} />
            {product.status === "archived" ? "This product is archived, so buyers cannot find it." : "Only you and admins can see this page until the product is approved."}
            {product.rejectionReason && <span className="text-danger">Reason: {product.rejectionReason}</span>}
          </div>
        </div>
      )}

      <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        <div className="min-w-0">
          <ProductGallery images={images} name={product.name} />
        </div>

        <div className="min-w-0">
          <p className="label">{product.categoryName}</p>
          <h1 className="mt-2 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight">{product.name}</h1>
          <p className="mt-4 text-lg text-ink-2">{product.shortDescription}</p>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <Rating value={product.avgRating} count={product.reviewCount} />
            <span className="num text-sm text-steel">{product.totalSales} sold</span>
          </div>

          <div className="mt-8">
            <PurchasePanel product={product} user={user} />
          </div>

          <Link href={`/sellers/${product.sellerId}`} className="mt-6 flex items-center gap-3 rounded-[4px] border border-rule p-4 transition-colors hover:border-rule-2">
            <Avatar className="size-11">
              <AvatarImage src={product.sellerImage || undefined} alt="" />
              <AvatarFallback className="bg-paper-3 text-sm">{initialsOf(product.sellerName)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm text-steel">Sold by</p>
              <p className="flex items-center gap-1.5 text-ink"><span className="truncate">{product.sellerName}</span>{product.sellerVerified && <VerifiedBadge />}</p>
            </div>
            <span className="ml-auto text-sm text-lime">View profile</span>
          </Link>
        </div>
      </div>

      <div className="shell mt-16 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
        <section aria-labelledby="about-title">
          <h2 id="about-title" className="text-3xl">About this product</h2>
          <div className="mt-5 space-y-4 text-ink-2 whitespace-pre-line">{product.description}</div>
          {product.tags?.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
              {product.tags.map((tag) => (
                <li key={tag}>
                  <Link href={`/products?q=${encodeURIComponent(tag)}`} className="inline-flex rounded-full border border-rule px-3 py-1 text-sm text-ink-2 hover:border-lime hover:text-ink">
                    #{tag}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="spec-title">
          <h2 id="spec-title" className="text-3xl">Inspection report</h2>
          <div className="ticks mt-5 bg-paper-2/60 px-6 py-3">
            <InspectionReport product={product} />
          </div>
          {showUpdate && (
            <div className="mt-4 flex gap-3 rounded-[4px] border border-lime/30 bg-lime/5 p-4">
              <RefreshCw className="mt-0.5 size-4 shrink-0 text-lime" aria-hidden="true" />
              <div>
                <p className="text-ink">Updated {formatDate(product.lastUpdatedAt)}</p>
                <p className="text-sm text-ink-2">{product.updateNote}</p>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="shell mt-20" aria-labelledby="reviews-title">
        <h2 id="reviews-title" className="mb-8 text-3xl">Ratings and reviews</h2>
        <ProductReviews productId={id} initialReviews={reviews || []} avgRating={product.avgRating} user={user} />
      </section>

      {similar?.length > 0 && (
        <section className="shell mt-20" aria-labelledby="similar-title">
          <h2 id="similar-title" className="mb-8 text-3xl">Similar products</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
