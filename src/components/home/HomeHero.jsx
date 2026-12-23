import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import CountUp from "@/components/shared/CountUp";
import SearchBar from "@/components/shared/SearchBar";
import { cn } from "@/lib/utils";
import HeroShowcase from "./HeroShowcase";
import PixelField from "./PixelField";

const HEADLINE = ["Digital", "assets,", "inspected", "before", "you", "buy."];

// On phones the order is: headline, search, products, then the buttons and figures.
// On wide screens the products sit beside everything else.
const HomeHero = ({ showcase = [], stats }) => {
  const figures = [
    { value: stats?.products, unit: "products" },
    { value: stats?.creators, unit: stats?.creators === 1 ? "creator" : "creators" },
    { value: stats?.sales, unit: "sales" },
  ].filter((figure) => typeof figure.value === "number" && figure.value > 0);

  return (
    <section className="relative overflow-hidden border-b border-rule">
      <PixelField />
      <div className="shell relative grid gap-y-9 py-10 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:content-center lg:gap-x-14 lg:gap-y-6 lg:py-10">
        <div className="mx-auto w-full max-w-xl text-center lg:mx-0 lg:self-end lg:text-left">
          <h1 className="text-[clamp(2.5rem,1.5rem+4.2vw,4.7rem)]">
            {HEADLINE.map((word, index) => (
              <span key={word}>
                <span
                  className={cn("inline-block animate-[word-in_600ms_var(--ease-out)_backwards]", word === "inspected" && "ticks ticks-lime px-[0.14em] pb-[0.06em] text-lime")}
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  {word}
                </span>{" "}
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-ink-2 sm:text-lg lg:mx-0">
            Templates, UI kits, code, fonts and <span className="whitespace-nowrap">e-books</span> from independent creators. See the real pages, file type and size first, then pay and download.
          </p>
          <SearchBar className="mt-7" />
        </div>

        {showcase.length > 0 && (
          <div className="mx-auto w-full max-w-xl lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center">
            <HeroShowcase items={showcase} />
          </div>
        )}

        <div className="mx-auto w-full max-w-xl lg:col-start-1 lg:mx-0 lg:self-start">
          <div className="grid grid-cols-2 gap-3 sm:flex sm:justify-center lg:justify-start">
            <Button render={<Link href="/products" />} size="lg" className="px-3 text-[0.95rem] sm:px-6 sm:text-base">
              Explore products
              <ArrowRight data-icon="inline-end" className="max-sm:hidden" />
            </Button>
            <Button render={<Link href="/become-seller" />} variant="outline" size="lg" className="px-3 text-[0.95rem] sm:px-6 sm:text-base">
              Become a seller
            </Button>
          </div>

          {figures.length > 0 && (
            <dl className="ticks mt-6 grid auto-cols-fr grid-flow-col bg-paper/60 py-3 text-center lg:max-w-md">
              {figures.map((figure, index) => (
                <div key={figure.unit} className={cn("px-3", index > 0 && "border-l border-rule")}>
                  <dt className="label">{figure.unit}</dt>
                  <dd className="num mt-0.5 text-2xl text-ink"><CountUp value={figure.value} /></dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
