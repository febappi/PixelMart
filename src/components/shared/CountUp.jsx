"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

// Counts up to a real figure once it is on screen. The final figure is in the HTML from the start.
const CountUp = ({ value, className }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!inView || reduce) return undefined;
    const node = ref.current;
    const controls = animate(0, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (current) => {
        node.textContent = Math.round(current).toLocaleString("en-US");
      },
    });
    return () => {
      controls.stop();
      node.textContent = value.toLocaleString("en-US");
    };
  }, [inView, reduce, value]);

  return <span ref={ref} className={className}>{value.toLocaleString("en-US")}</span>;
};

export default CountUp;
