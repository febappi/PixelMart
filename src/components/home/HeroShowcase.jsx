"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import Price from "@/components/shared/Price";
import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/format";
import { cn } from "@/lib/utils";

const CHANGE_MS = 5000; // time on each product
const RESUME_MS = 12000; // after a visitor picks something, wait this long before moving on
const SWIPE_PX = 45;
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
// It moves on by itself. Picking a type or preview, or swiping, holds that product for a while, then it carries on.
// Resting the mouse on it does not stop it; the pause button does.
const HeroShowcase = ({ items }) => {
  const ref = useRef(null);
  const chips = useRef(null);
  const touch = useRef(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(0); // counts the visitor's picks; 0 while it runs by itself
  const [changed, setChanged] = useState(false);
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState([]);

  const canPlay = items.length > 1 && !reduce;
  const running = canPlay && playing && inView;
  const wait = held ? RESUME_MS : CHANGE_MS;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => {
      setHeld(0);
      setChanged(true);
      setPreview(0);
      setActive((current) => (current + 1) % items.length);
    }, wait);
    return () => clearTimeout(timer);
  }, [running, wait, held, active, preview, items.length]);

  // On phones the types are one swipeable row, so keep the current one in the middle of it
  useEffect(() => {
    const row = chips.current;
    const chip = row?.children[active];
    if (!chip || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const show = (nextActive, nextPreview) => {
    setHeld((count) => count + 1);
    if (nextActive === active && nextPreview === preview) return;
    setChanged(true);
    setActive(nextActive);
    setPreview(nextPreview);
  };
  const step = (direction) => show((active + direction + items.length) % items.length, 0);

  const onTouchStart = (event) => {
    touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };
  const onTouchEnd = (event) => {
    if (!touch.current) return;
    const x = event.changedTouches[0].clientX - touch.current.x;
    const y = event.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(x) > SWIPE_PX && Math.abs(x) > Math.abs(y) * 1.5) step(x < 0 ? 1 : -1);
  };

  const item = items[active];
  const src = item.images[preview];
  const size = formatFileSize(item.fileSize);
  const markFailed = (image) => setFailed((list) => (list.includes(image) ? list : [...list, image]));
  const roundButton = "inline-flex size-9 items-center justify-center rounded-full border border-rule-2 text-ink-2 transition-colors hover:border-lime hover:text-lime";

  return (
    <div ref={ref} role="group" aria-label="Products you can buy, by type" className="relative">
      <div className="pointer-events-none absolute -inset-10 bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--color-lime)_13%,transparent),transparent)]" aria-hidden="true" />

      <div ref={chips} className="snap-row gap-2 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
        {items.map((entry, index) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={index === active}
            onClick={() => show(index, 0)}
            className={cn(
              "relative h-9 overflow-hidden rounded-full border px-4 text-sm whitespace-nowrap transition-colors",
              index === active ? "border-lime bg-lime text-lime-ink" : "border-rule-2 bg-paper/70 text-ink-2 hover:border-steel hover:text-ink",
            )}
          >
            {entry.type}
            {index === active && running && (
              <span
                key={`${held}-${preview}`}
                className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-lime-ink/60"
                style={{ animation: `fill-x ${wait}ms linear` }}
                aria-hidden="true"
              />
            )}
          </button>
        ))}
      </div>

      <div className="ticks relative mt-4 touch-pan-y bg-paper-2/90 p-3" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_6rem]">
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
                sizes="(min-width: 1024px) 480px, 92vw"
                className="object-cover"
                onLoad={() => setLoaded(src)}
                onError={() => markFailed(src)}
              />
            )}
            {changed && !failed.includes(src) && <PixelCover key={`${src}-cover`} ready={loaded === src} />}
          </Link>

          <div className="grid grid-cols-3 content-start gap-3 sm:grid-cols-1">
            {item.images.map((image, index) => (
              <button
                key={image}
                type="button"
                aria-label={`Show preview ${index + 1} of ${item.name}`}
                aria-pressed={index === preview}
                onClick={() => show(active, index)}
                className={cn(
                  "relative block aspect-[16/10] w-full overflow-hidden rounded-[3px] border bg-paper-3 transition-[border-color,opacity] sm:aspect-[4/3]",
                  index === preview ? "border-lime" : "border-rule-2 opacity-70 hover:opacity-100",
                )}
              >
                {!failed.includes(image) && <Image src={image} alt="" fill sizes="(min-width: 640px) 96px, 30vw" className="object-cover" onError={() => markFailed(image)} />}
              </button>
            ))}
          </div>
        </div>

        <div key={item.id} className="flex animate-[page-enter_400ms_var(--ease-out)] items-center justify-between gap-4 px-1 pt-4">
          <div className="min-w-0">
            <p className="truncate text-lg text-ink">{item.name}</p>
            <p className="num mt-0.5 text-sm text-steel">
              {item.fileType} file, {size.value} {size.unit}
            </p>
          </div>
          <Price price={item.price} discountPrice={item.discountPrice} size="text-2xl" className="shrink-0" />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-rule px-1 pt-3">
          {items.length > 1 && (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => step(-1)} aria-label="Previous product" className={roundButton}><ChevronLeft className="size-4" /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next product" className={roundButton}><ChevronRight className="size-4" /></button>
              {canPlay && (
                <button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause slideshow" : "Play slideshow"} className={roundButton}>
                  {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                </button>
              )}
              <span className="num ml-1 hidden text-sm text-steel sm:inline">{active + 1} of {items.length}</span>
            </div>
          )}
          <Button render={<Link href={`/products/${item.id}`} />} variant="outline" className="ml-auto">
            View product <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default HeroShowcase;
