import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/shared/Reveal";

// Every product type as a door into Explore, pictured with its best seller
const CategoryTiles = ({ categories = [] }) => (
  <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
    {categories.map((category, index) => (
      <Reveal as="li" key={category.slug} delay={(index % 4) * 0.05}>
        <Link href={`/products?category=${category.slug}`} className="card-lift ticks group relative block aspect-[4/3] overflow-hidden bg-paper-2">
          {category.image && (
            <Image
              src={category.image}
              alt=""
              fill
              sizes="(min-width: 1024px) 290px, 46vw"
              className="object-cover opacity-55 transition-[opacity,transform] duration-500 group-hover:scale-105 group-hover:opacity-80"
            />
          )}
          <span className="absolute inset-0 bg-linear-to-t from-paper via-paper/55 to-transparent" aria-hidden="true" />
          <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 sm:p-4">
            <span className="min-w-0">
              <span className="block leading-tight text-ink sm:text-lg">{category.name}</span>
              <span className="num mt-1 block text-sm text-ink-2">{category.productCount} product{category.productCount === 1 ? "" : "s"}</span>
            </span>
            <ArrowUpRight className="size-5 shrink-0 text-ink-2 transition-[color,transform] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-lime" aria-hidden="true" />
          </span>
        </Link>
      </Reveal>
    ))}
  </ul>
);

export default CategoryTiles;
