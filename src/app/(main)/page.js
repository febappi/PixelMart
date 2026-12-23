import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import AiRecommender from "@/components/home/AiRecommender";
import CategoryTiles from "@/components/home/CategoryTiles";
import CreatorsIndex from "@/components/home/CreatorsIndex";
import EarningsCalculator from "@/components/home/EarningsCalculator";
import HomeHero from "@/components/home/HomeHero";
import HowItWorks from "@/components/home/HowItWorks";
import ReviewsWall from "@/components/home/ReviewsWall";
import TrendingLog from "@/components/home/TrendingLog";
import WhyPixelMart from "@/components/home/WhyPixelMart";
import ProductCard from "@/components/products/ProductCard";
import EmptyState from "@/components/shared/EmptyState";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { publicFetch } from "@/lib/server-api";

// One product per category for the hero, the best seller first
const pickShowcase = (categories, products) =>
  categories.flatMap((category) => {
    const product = products.find((entry) => entry.category === category.slug && entry.thumbnail);
    if (!product) return [];
    return {
      id: product._id,
      type: category.name,
      name: product.name,
      fileType: product.fileType,
      fileSize: product.fileSize,
      price: product.price,
      discountPrice: product.discountPrice,
      images: [...new Set([product.thumbnail, ...(product.previewImages || [])])].slice(0, 3),
    };
  });

export default async function HomePage() {
  const [featured, trending, categories, reviews, creators, stats, popular] = await Promise.all([
    publicFetch("/products/featured"),
    publicFetch("/products/trending"),
    publicFetch("/categories"),
    publicFetch("/reviews/latest"),
    publicFetch("/users/creators"),
    publicFetch("/stats/home"),
    publicFetch("/products?sort=popular&limit=50"),
  ]);

  const featuredProducts = featured || [];
  const trendingProducts = (trending || []).filter((product) => product.totalSales > 0);
  const reviewList = reviews || [];
  const creatorList = creators || [];
  const popularProducts = popular?.products || [];
  const tiles = (categories || [])
    .filter((category) => category.productCount > 0)
    .map((category) => ({ ...category, image: popularProducts.find((product) => product.category === category.slug)?.thumbnail }));

  return (
    <>
      <HomeHero showcase={pickShowcase(categories || [], popularProducts)} stats={stats} />

      <section className="shell py-16 md:py-28" aria-labelledby="featured-title">
        <SectionHeading
          title={<span id="featured-title">Featured products</span>}
          lead="Approved listings with the best ratings right now. Each one shows its format, size and price before you open it."
          action={
            <Button render={<Link href="/products" />} variant="outline">
              View all products <ArrowRight data-icon="inline-end" />
            </Button>
          }
        />
        {featuredProducts.length ? (
          <div className="mt-10 grid gap-5 md:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product, index) => (
              <Reveal key={product._id} delay={(index % 3) * 0.06}>
                <ProductCard product={product} priority={index < 3} />
              </Reveal>
            ))}
          </div>
        ) : (
          <EmptyState className="mt-12" title={featured ? "No products yet" : "Products could not be loaded"} text={featured ? "Approved products will appear here." : "The server did not respond. Please refresh in a moment."} />
        )}
      </section>

      {tiles.length > 0 && (
        <section className="border-t border-rule py-16 md:py-28" aria-labelledby="types-title">
          <div className="shell">
            <SectionHeading title={<span id="types-title">Browse by type</span>} lead="Go straight to the kind of file you are after." />
            <div className="mt-10 md:mt-12">
              <CategoryTiles categories={tiles} />
            </div>
          </div>
        </section>
      )}

      {trendingProducts.length > 0 && (
        <section className="border-y border-rule bg-paper-2/40 py-16 md:py-28" aria-labelledby="trending-title">
          <div className="shell">
            <SectionHeading
              title={<span id="trending-title">Trending now</span>}
              lead="What buyers are choosing, ranked by completed purchases."
              action={
                <Button render={<Link href="/products?sort=popular" />} variant="outline">
                  Best sellers <ArrowRight data-icon="inline-end" />
                </Button>
              }
            />
            <Reveal className="mt-10">
              <TrendingLog products={trendingProducts} />
            </Reveal>
          </div>
        </section>
      )}

      <section className="shell py-16 md:py-28" aria-labelledby="how-title">
        <SectionHeading title={<span id="how-title">From search to download</span>} lead="Four steps, and nothing is hidden until after you pay." />
        <div className="mt-10 md:mt-14">
          <HowItWorks />
        </div>
      </section>

      <section className="border-y border-rule bg-paper-2/40 py-16 md:py-28" aria-labelledby="ai-title">
        <div className="shell">
          <SectionHeading
            centered
            title={<span id="ai-title">Not sure what you need?</span>}
            lead="Describe the project you are working on. Our AI reads the catalogue and suggests the products that fit, with a reason for each."
          />
          <div className="mt-10">
            <AiRecommender />
          </div>
        </div>
      </section>

      <section className="shell py-16 md:py-28" aria-labelledby="why-title">
        <SectionHeading title={<span id="why-title">Why PixelMart</span>} lead="Built for buyers who want to know what they are getting, and creators who want to be paid fairly." />
        <div className="mt-10 md:mt-12">
          <WhyPixelMart />
        </div>
      </section>

      {reviewList.length > 0 && (
        <section className="border-y border-rule bg-paper-2/40 py-16 md:py-28" aria-labelledby="reviews-title">
          <div className="shell">
            <SectionHeading title={<span id="reviews-title">What buyers say</span>} lead="Reviews can only be written by people who bought the product." />
            <div className="mt-10 md:mt-12">
              <ReviewsWall reviews={reviewList} />
            </div>
          </div>
        </section>
      )}

      {creatorList.length > 0 && (
        <section className="shell py-16 md:py-28" aria-labelledby="creators-title">
          <SectionHeading title={<span id="creators-title">Featured creators</span>} lead="The independent studios and makers behind the catalogue." />
          <div className="mt-10 md:mt-12">
            <CreatorsIndex creators={creatorList} products={popularProducts} />
          </div>
        </section>
      )}

      <section className="border-t border-rule py-16 md:py-28" aria-labelledby="earn-title">
        <div className="shell grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div className="text-center lg:text-left">
            <h2 id="earn-title" className="section-title">Sell what you make</h2>
            <p className="section-lead mx-auto mt-4 lg:mx-0">
              Apply once, get approved by our team, and list your templates, kits and books. Work out what a month could look like.
            </p>
            <Button render={<Link href="/become-seller" />} size="lg" className="mt-8">
              Become a seller <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
          <Reveal>
            <EarningsCalculator />
          </Reveal>
        </div>
      </section>
    </>
  );
}
