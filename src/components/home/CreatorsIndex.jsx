import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Reveal from "@/components/shared/Reveal";
import { initialsOf } from "@/lib/format";

// Featured creators as an index: each one's approved product count set as a measured figure
const CreatorsIndex = ({ creators = [] }) => (
  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
    {creators.map((creator, index) => (
      <Reveal as="li" key={creator._id} delay={index * 0.06}>
        <Link href={`/sellers/${creator._id}`} className="card-lift ticks flex h-full flex-col items-start bg-paper-2/60 p-6">
          <Avatar className="size-16 border border-rule-2">
            <AvatarImage src={creator.image || undefined} alt="" />
            <AvatarFallback className="bg-paper-3 text-lg">{initialsOf(creator.name)}</AvatarFallback>
          </Avatar>
          <h3 className="mt-5 text-xl">{creator.name}</h3>
          {creator.bio && <p className="mt-2 line-clamp-2 text-sm text-ink-2">{creator.bio}</p>}
          <dl className="mt-auto grid w-full grid-cols-2 gap-4 border-t border-rule pt-4">
            <div>
              <dt className="label">Products</dt>
              <dd className="num text-[1.9rem] leading-tight font-extralight text-ink">{creator.productCount}</dd>
            </div>
            <div>
              <dt className="label">Sales</dt>
              <dd className="num text-[1.9rem] leading-tight font-extralight text-ink">{creator.totalSales}</dd>
            </div>
          </dl>
        </Link>
      </Reveal>
    ))}
  </ul>
);

export default CreatorsIndex;
