import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/shared/EmptyState";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { formatDate, initialsOf } from "@/lib/format";
import { publicFetch } from "@/lib/server-api";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const data = await publicFetch(`/users/sellers/${id}`);
  return { title: data ? data.seller.storeName || data.seller.name : "Seller" };
}

// A creator's public page: profile, figures and approved products
export default async function SellerProfilePage({ params }) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const data = await publicFetch(`/users/sellers/${id}`, { revalidate: 60 });
  if (!data) notFound();
  const { seller, products, stats } = data;
  const name = seller.storeName || seller.name;

  return (
    <div className="shell py-12 md:py-16">
      <header className="ticks grid gap-8 bg-paper-2/60 p-6 md:grid-cols-[auto_1fr_auto] md:items-center md:p-8">
        <Avatar className="size-24 border border-rule-2">
          <AvatarImage src={seller.image || undefined} alt="" />
          <AvatarFallback className="bg-paper-3 text-2xl">{initialsOf(name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[clamp(2rem,1.6rem+1.6vw,2.8rem)]">
            {name} {seller.isVerified && <VerifiedBadge withLabel className="tracking-normal" />}
          </h1>
          {seller.storeName && seller.storeName !== seller.name && <p className="text-ink-2">by {seller.name}</p>}
          {seller.bio && <p className="mt-3 max-w-2xl text-ink-2">{seller.bio}</p>}
          <p className="mt-3 flex flex-wrap items-center gap-4 text-sm text-steel">
            Selling since {formatDate(seller.createdAt)}
            {seller.website && (
              <a href={seller.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-lime hover:underline">
                Website <ExternalLink className="size-3.5" />
              </a>
            )}
          </p>
        </div>
        <dl className="grid grid-cols-3 gap-6 md:grid-cols-1 md:gap-3 md:border-l md:border-rule md:pl-8">
          <div><dt className="label">Products</dt><dd className="num text-2xl font-extralight">{stats.productCount}</dd></div>
          <div><dt className="label">Sales</dt><dd className="num text-2xl font-extralight">{stats.totalSales}</dd></div>
          <div><dt className="label">Rating</dt><dd className="num text-2xl font-extralight">{stats.avgRating ? stats.avgRating.toFixed(1) : "–"}</dd></div>
        </dl>
      </header>

      <h2 className="mt-14 mb-8 text-3xl">Products by {name}</h2>
      {products.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => <ProductCard key={product._id} product={product} />)}
        </div>
      ) : (
        <EmptyState title="No products yet" text="This creator has no approved products right now." />
      )}
    </div>
  );
}
