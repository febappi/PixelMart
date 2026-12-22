import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/shared/SearchBar";
import AssetCloud from "./AssetCloud";

const HomeHero = ({ categories = [], stats }) => {
  const counts = Object.fromEntries(categories.map((category) => [category.slug, category.productCount]));
  const figures = [
    { value: stats?.products, unit: "products", label: "approved and listed" },
    { value: stats?.creators, unit: "creators", label: "selling today" },
    { value: stats?.sales, unit: "sales", label: "sold through checkout" },
  ].filter((figure) => typeof figure.value === "number" && figure.value > 0);

  return (
    <section className="relative overflow-hidden border-b border-rule">
      <div className="shell grid min-h-[calc(100svh-4rem)] items-center gap-6 py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:py-0">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-[clamp(2.6rem,1.6rem+4.4vw,4.9rem)]">Digital assets, inspected before you buy.</h1>
          <p className="mt-6 max-w-md text-lg text-ink-2">
            Templates, UI kits, code and e-books from independent creators.
          </p>
          <SearchBar className="mt-8" />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button render={<Link href="/products" />} variant="outline" size="lg">
              Explore products
              <ArrowRight data-icon="inline-end" />
            </Button>
            {categories.slice(0, 2).map((category) => (
              <Link
                key={category.slug}
                href={`/products?category=${category.slug}`}
                className="rounded-full px-3 py-2 text-sm text-steel transition-colors hover:text-ink"
              >
                {category.name}
              </Link>
            ))}
          </div>

          {figures.length > 0 && (
            <dl className="ticks mt-10 inline-grid max-w-md auto-cols-fr grid-flow-col gap-x-4 px-4 py-3">
              {figures.map((figure, index) => (
                <div key={figure.unit} className={index > 0 ? "min-w-20 border-l border-rule pl-4" : "min-w-20"}>
                  <dt className="label">{figure.unit}</dt>
                  <dd className="num mt-0.5 text-xl text-ink">{figure.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="relative h-[340px] sm:h-[420px] lg:h-[620px]">
          <div className="absolute inset-0">
            <AssetCloud counts={counts} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
