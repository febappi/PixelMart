"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import Price from "@/components/shared/Price";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";

const CHANGE_MS = 6000;
const COLUMNS = 16;
const ROWS = 12;

// Each pixel clears at its own moment; fixed order so every render matches
const PIXELS = Array.from({ length: COLUMNS * ROWS }, (_, index) => ((index * 73) % 97) * 5);

// Covers a preview until it has loaded, then clears pixel by pixel
const PixelCover = ({ ready }) => (
  <span
    className="pointer-events-none absolute inset-0 grid motion-reduce:hidden"
    style={{ gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`, gridTemplateRows: `repeat(${ROWS}, 1fr)` }}
    aria-hidden="true"
  >
    {PIXELS.map((delay, index) => (
      <span
        key={index}
        className={cn("-m-px bg-paper-3", ready && "animate-[pixel-clear_180ms_ease-out_forwards]")}
        style={ready ? { animationDelay: `${delay}ms` } : undefined}
      />
    ))}
  </span>
);

// The hero's visual: one real product per asset type, with its previews, file type, size and price.
// It moves to the next type by itself until the visitor picks something or pauses it.
const HeroShowcase = ({ items }) => {
  const ref = useRef(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [changed, setChanged] = useState(false);
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState([]);

  const canPlay = items.length > 1 && !reduce;
  const running = canPlay && playing && inView && !hovered;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setChanged(true);
      setPreview(0);
      setActive((current) => (current + 1) % items.length);
    }, CHANGE_MS);
    return () => clearInterval(timer);
  }, [running, items.length]);

  const show = (nextActive, nextPreview) => {
    setPlaying(false);
    if (nextActive === active && nextPreview === preview) return;
    setChanged(true);
    setActive(nextActive);
    setPreview(nextPreview);
  };

  const item = items[active];
  const src = item.images[preview];
  const size = formatFileSize(item.fileSize);
  const markFailed = (image) => setFailed((list) => (list.includes(image) ? list : [...list, image]));

  return (
    <div ref={ref} role="group" aria-label="Products you can buy, by type">
      <div className="flex flex-wrap gap-2">
        {items.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={index === active}
            onClick={() => show(index, 0)}
            className={cn(
              "h-9 cursor-pointer rounded-full border px-3.5 text-sm transition-colors",
              index === active ? "border-lime bg-lime text-lime-ink" : "border-rule-2 text-ink-2 hover:border-steel hover:text-ink",
            )}
          >
            {entry.type}
          </button>
        ))}
      </div>

      <div
        className="ticks mt-4 bg-paper-2/60 p-3"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <div className="grid grid-cols-[minmax(0,1fr)_3.75rem] gap-3 sm:grid-cols-[minmax(0,1fr)_6rem]">
          <Link href={`/products/${item.id}`} className="relative block aspect-[4/3] overflow-hidden rounded-[3px] bg-paper-3">
            {failed.includes(src) ? (
              <span className="absolute inset-0 flex items-center justify-center text-4xl font-light text-steel">{item.fileType}</span>
            ) : (
              <Image
                key={src}
                src={src}
                alt={`Preview ${preview + 1} of ${item.name}`}
                fill
                priority={!changed}
                sizes="(min-width: 1024px) 480px, 85vw"
                className="object-cover"
                onLoad={() => setLoaded(src)}
                onError={() => markFailed(src)}
              />
            )}
            {changed && !failed.includes(src) && <PixelCover key={`${src}-cover`} ready={loaded === src} />}
          </Link>

          <div className="flex flex-col gap-2 sm:gap-3">
            {item.images.map((image, index) => (
              <button
                key={image}
                type="button"
                aria-label={`Show preview ${index + 1} of ${item.name}`}
                aria-pressed={index === preview}
                onClick={() => show(active, index)}
                className={cn(
                  "relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[3px] border bg-paper-3 transition-[border-color,opacity]",
                  index === preview ? "border-lime" : "border-rule-2 opacity-70 hover:opacity-100",
                )}
              >
                {!failed.includes(image) && <Image src={image} alt="" fill sizes="96px" className="object-cover" onError={() => markFailed(image)} />}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1 pt-4 pb-1">
          <div className="min-w-0 flex-1 basis-56">
            <p className="truncate text-lg text-ink">{item.name}</p>
            <p className="num mt-0.5 text-sm text-steel">
              {item.fileType} file, {size.value} {size.unit}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Price price={item.price} discountPrice={item.discountPrice} />
            <Button render={<Link href={`/products/${item.id}`} />} variant="outline">
              View product <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      </div>

      {canPlay && (
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          className="mt-3 inline-flex h-9 cursor-pointer items-center gap-2 text-sm text-steel hover:text-ink"
        >
          {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          {playing ? "Pause slideshow" : "Play slideshow"}
        </button>
      )}
    </div>
  );
};

export default HeroShowcase;
