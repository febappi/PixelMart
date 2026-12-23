"use client";

import { Children, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Cards in one row that swipes on phones and moves with buttons on every screen.
// itemClassName sets how many cards fit side by side.
const SnapCarousel = ({ children, label, itemClassName = "w-[86%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]" }) => {
  const row = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const [current, setCurrent] = useState(0);
  const items = Children.toArray(children);

  const measure = () => {
    const node = row.current;
    const step = node.children[1] ? node.children[1].offsetLeft - node.children[0].offsetLeft : node.clientWidth;
    const start = node.scrollLeft < 8;
    const end = node.scrollLeft + node.clientWidth > node.scrollWidth - 8;
    setEdge({ start, end });
    setCurrent(end ? items.length - 1 : Math.round(node.scrollLeft / step));
  };

  const move = (direction) => {
    const node = row.current;
    const step = node.children[1] ? node.children[1].offsetLeft - node.children[0].offsetLeft : node.clientWidth;
    node.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const button = "inline-flex size-10 items-center justify-center rounded-full border border-rule-2 text-ink transition-colors hover:border-lime hover:text-lime disabled:opacity-35 disabled:hover:border-rule-2 disabled:hover:text-ink";

  return (
    <div role="group" aria-label={label}>
      <ul ref={row} onScroll={measure} className="snap-row gap-5">
        {items.map((child) => (
          <li key={child.key} className={itemClassName}>{child}</li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className={cn("mt-6 flex items-center justify-center gap-5", items.length <= 3 && "lg:hidden")}>
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="Previous" className={button}><ChevronLeft className="size-5" /></button>
          <span className="flex gap-1.5" aria-hidden="true">
            {items.map((child, index) => (
              <span key={child.key} className={cn("size-2 transition-[background-color,width]", index === current ? "w-5 bg-lime" : "bg-rule-2")} />
            ))}
          </span>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="Next" className={button}><ChevronRight className="size-5" /></button>
        </div>
      )}
    </div>
  );
};

export default SnapCarousel;
