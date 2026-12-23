import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/shared/SearchBar";
import HeroShowcase from "./HeroShowcase";

const HomeHero = ({ showcase = [], stats }) => {
  const figures = [
    { value: stats?.products, unit: "products", label: "approved and listed" },
    { value: stats?.creators, unit: "creators", label: "selling today" },
    { value: stats?.sales, unit: "sales", label: "sold through checkout" },
  ].filter((figure) => typeof figure.value === "number" && figure.value > 0);

  return (
    <section className="relative overflow-hidden border-b border-rule">
      <div className="shell grid min-h-[calc(100svh-4rem)] items-center gap-12 py-10 lg:grid-cols-2 lg:gap-14 lg:py-12">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-[clamp(2.6rem,1.6rem+4.4vw,4.9rem)]">Digital assets, inspected before you buy.</h1>
          <p className="mt-6 max-w-md text-lg text-ink-2">
            Buy templates, UI kits, code, fonts and e-books from independent creators. Look at the real pages, file type and size first, then pay and download.
          </p>
          <SearchBar className="mt-8" />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button render={<Link href="/products" />} variant="outline" size="lg">
              Explore products
              <ArrowRight data-icon="inline-end" />
            </Button>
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

        {showcase.length > 0 && <HeroShowcase items={showcase} />}
      </div>
    </section>
  );
};

export default HomeHero;
