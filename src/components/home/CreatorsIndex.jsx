import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Reveal from "@/components/shared/Reveal";
import VerifiedBadge from "@/components/shared/VerifiedBadge";
import { initialsOf } from "@/lib/format";
import { cn } from "@/lib/utils";

// Each creator with a strip of their best work. A single creator gets the full width; more share the row.
const CreatorsIndex = ({ creators = [], products = [] }) => {
  const alone = creators.length === 1;
  return (
    <ul className={cn("grid gap-5", !alone && "sm:grid-cols-2", creators.length > 2 && "lg:grid-cols-3", creators.length === 4 && "lg:grid-cols-4")}>
      {creators.map((creator, index) => {
        const work = products.filter((product) => product.sellerId === creator._id).slice(0, alone ? 6 : 3);
        return (
          <Reveal as="li" key={creator._id} delay={index * 0.06}>
            <Link
              href={`/sellers/${creator._id}`}
              className={cn("card-lift spot ticks group flex h-full flex-col gap-6 bg-paper-2/60 p-5 md:p-7", alone && "lg:flex-row lg:items-center lg:gap-10")}
            >
              <div className={cn("flex flex-1 flex-col items-center text-center", alone && "lg:max-w-sm")}>
                <Avatar className="size-24 border-2 border-lime p-1 after:hidden">
                  <AvatarImage src={creator.image || undefined} alt="" className="rounded-full" />
                  <AvatarFallback className="bg-paper-3 text-2xl">{initialsOf(creator.name)}</AvatarFallback>
                </Avatar>
                <h3 className="mt-5 text-2xl">{creator.name} {creator.isVerified && <VerifiedBadge />}</h3>
                {creator.bio && <p className="mt-2 line-clamp-2 text-ink-2">{creator.bio}</p>}
                {/* Pushed down, so the numbers line up when a creator has no bio */}
                <div className="mt-auto flex w-full justify-center pt-5">
                  <dl className="grid w-full max-w-xs grid-cols-2 border-y border-rule py-3">
                    <div>
                      <dt className="label">Products</dt>
                      <dd className="num text-2xl font-extralight text-ink">{creator.productCount}</dd>
                    </div>
                    <div className="border-l border-rule">
                      <dt className="label">Sales</dt>
                      <dd className="num text-2xl font-extralight text-ink">{creator.totalSales}</dd>
                    </div>
                  </dl>
                </div>
                <span className="mt-5 inline-flex items-center gap-2 text-lime">
                  See their work <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </div>
              {work.length > 0 && (
                <div className={cn("grid grid-cols-3 gap-2", alone && "sm:gap-3 lg:flex-[1.6]")} aria-hidden="true">
                  {work.map((product) => (
                    <span key={product._id} className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-paper-3">
                      <Image src={product.thumbnail} alt="" fill sizes={alone ? "(min-width: 1024px) 230px, 30vw" : "120px"} className="object-cover" />
                    </span>
                  ))}
                </div>
              )}
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );
};

export default CreatorsIndex;
