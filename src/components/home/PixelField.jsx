"use client";

import { useEffect, useRef } from "react";

const CELL = 32;

// The hero's backdrop: squares of the pixel grid light up under the pointer and fade away.
// It only draws while something is lit, and does nothing for visitors who prefer less motion.
const PixelField = () => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const area = canvas.parentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const context = canvas.getContext("2d");
    const lime = getComputedStyle(document.documentElement).getPropertyValue("--color-lime");
    const lit = new Map();
    let frame = 0;

    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = lime;
      lit.forEach((strength, key) => {
        const [column, row] = key.split(",").map(Number);
        context.globalAlpha = strength;
        context.fillRect(column * CELL + 1, row * CELL + 1, CELL - 1, CELL - 1);
        const next = strength * 0.975 - 0.001;
        if (next <= 0.004) lit.delete(key);
        else lit.set(key, next);
      });
      frame = requestAnimationFrame(lit.size ? draw : stop);
    };
    const stop = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      frame = 0;
      if (lit.size) draw();
    };

    const light = (column, row, strength) => {
      lit.set(`${column},${row}`, strength);
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const onMove = (event) => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      light(Math.floor((event.clientX - box.left) / CELL), Math.floor((event.clientY - box.top) / CELL), 0.2);
    };

    // A few squares also light up alone, so the grid is alive on phones too
    const twinkle = setInterval(() => {
      if (document.hidden || canvas.getBoundingClientRect().bottom < 0) return;
      light(Math.floor((Math.random() * canvas.width) / CELL), Math.floor((Math.random() * canvas.height) / CELL), 0.12);
    }, 700);

    const observer = new ResizeObserver(() => {
      canvas.width = area.offsetWidth;
      canvas.height = area.offsetHeight;
    });
    observer.observe(area);
    area.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      observer.disconnect();
      area.removeEventListener("pointermove", onMove);
      clearInterval(twinkle);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="pixel-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <canvas ref={ref} className="pointer-events-none absolute inset-0" aria-hidden="true" />
    </>
  );
};

export default PixelField;
