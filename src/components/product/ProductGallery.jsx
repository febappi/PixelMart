"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

const ProductGallery = ({ images = [], name }) => {
  const [active, setActive] = useState(0);
  const current = images[active] || images[0];

  return (
    <div>
      <div className="ticks relative aspect-[4/3] overflow-hidden bg-paper-2 p-2">
        <div className="relative h-full w-full overflow-hidden rounded-[3px] bg-paper-3">
          {current && <Image src={current} alt={`${name}, preview ${active + 1} of ${images.length}`} fill priority sizes="(min-width: 1024px) 640px, 94vw" className="object-cover" />}
        </div>
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6" aria-label="Preview images">
          {images.map((image, index) => (
            <li key={image + index}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Show preview ${index + 1}`}
                aria-current={index === active}
                className={cn("relative block aspect-[4/3] w-full overflow-hidden rounded-[3px] border bg-paper-3 transition-colors", index === active ? "border-lime" : "border-rule hover:border-rule-2")}
              >
                <Image src={image} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ProductGallery;
