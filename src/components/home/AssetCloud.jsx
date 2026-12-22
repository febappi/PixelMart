"use client";

import { useEffect, useRef, useState } from "react";

// The hero's signature: thousands of measured points that reshape into each kind of digital asset
// (a font glyph, code braces, a slide stack, an open book, a UI kit grid) while a sweep passes through.
// Points only: no lines, no glow. Pauses off screen; one still frame for reduced motion.

const POINT_COUNT = 2400;
const HOLD_MS = 4200;
const MORPH_MS = 1400;

export const ASSET_SHAPES = [
  { key: "font", label: "Fonts", detail: "TTF and OTF", category: "fonts" },
  { key: "code", label: "Source code", detail: "ZIP packages", category: "source-code" },
  { key: "slides", label: "Presentation templates", detail: "PPTX and Keynote", category: "presentation-templates" },
  { key: "book", label: "E-books", detail: "PDF and EPUB", category: "e-books" },
  { key: "grid", label: "UI kits", detail: "Figma and Sketch", category: "ui-kits" },
];

const random = (seed) => {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};

// Samples filled pixels of a drawing into points in the -1..1 square
const sampleDrawing = (draw, count, depth, rand) => {
  const size = 220;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  draw(ctx, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const filled = [];
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      if (data[(y * size + x) * 4 + 3] > 128) filled.push([x / size * 2 - 1, y / size * 2 - 1]);
    }
  }
  return Array.from({ length: count }, () => {
    const [x, y] = filled[Math.floor(rand() * filled.length)] || [0, 0];
    return [x + (rand() - 0.5) * 0.012, y + (rand() - 0.5) * 0.012, (rand() - 0.5) * depth];
  });
};

const buildShapes = () => {
  const rand = random(7);
  const font = sampleDrawing((ctx, size) => {
    ctx.font = `300 ${size * 0.62}px Geologica, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Aa", size / 2, size * 0.53);
  }, POINT_COUNT, 0.28, rand);

  const code = sampleDrawing((ctx, size) => {
    ctx.font = `300 ${size * 0.6}px Geologica, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("{ }", size / 2, size * 0.5);
  }, POINT_COUNT, 0.3, rand);

  // Three slides stacked in depth, the front one with a title bar and a chart
  const slides = Array.from({ length: POINT_COUNT }, (_, index) => {
    const layer = index % 3;
    const offset = (layer - 1) * 0.16;
    const onEdge = rand() < 0.55;
    let x;
    let y;
    if (onEdge) {
      const t = rand() * 4;
      const side = Math.floor(t);
      const f = t - side;
      x = side === 0 ? f * 2 - 1 : side === 1 ? 1 : side === 2 ? 1 - f * 2 : -1;
      y = side === 0 ? -1 : side === 1 ? f * 2 - 1 : side === 2 ? 1 : 1 - f * 2;
    } else if (layer === 2) {
      const bar = rand() < 0.4;
      x = bar ? -0.75 + rand() * 0.9 : -0.6 + Math.floor(rand() * 5) * 0.3 + rand() * 0.14;
      y = bar ? -0.62 + rand() * 0.1 : 0.7 - rand() * (0.35 + ((Math.floor((x + 0.6) / 0.3) % 3) * 0.3));
    } else {
      x = rand() * 2 - 1;
      y = rand() * 2 - 1;
      if (rand() < 0.75) return [x * 0.82 - offset, y * 0.56 - offset * 0.6, offset * 1.6];
    }
    return [x * 0.82 - offset, y * 0.56 - offset * 0.6, offset * 1.6];
  });

  // An open book: two curved pages meeting at the spine
  const book = Array.from({ length: POINT_COUNT }, () => {
    const side = rand() < 0.5 ? -1 : 1;
    const u = rand();
    const v = rand() * 2 - 1;
    const x = side * u * 0.95;
    const z = -Math.sin(u * Math.PI) * 0.22 + u * 0.12;
    const lines = rand() < 0.6;
    const y = lines ? Math.round(v * 6) / 6 * 0.62 + (rand() - 0.5) * 0.02 : v * 0.68;
    return [x, y, z];
  });

  // A UI kit: a 3 x 3 grid of rounded components at different depths
  const grid = Array.from({ length: POINT_COUNT }, () => {
    const cell = Math.floor(rand() * 9);
    const cx = (cell % 3) - 1;
    const cy = Math.floor(cell / 3) - 1;
    const angle = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 0.26;
    const square = rand() < 0.5;
    const px = square ? (rand() - 0.5) * 0.48 : Math.cos(angle) * r;
    const py = square ? (rand() - 0.5) * 0.48 : Math.sin(angle) * r;
    return [cx * 0.62 + px, cy * 0.62 + py, ((cell * 37) % 5 - 2) * 0.07];
  });

  return [font, code, slides, book, grid];
};

const parseOklch = (value) => {
  const match = /oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/.exec(value || "");
  return match ? match.slice(1).map(Number) : [70, 0.04, 232];
};

const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const AssetCloud = ({ counts = {}, onShapeChange }) => {
  const canvasRef = useRef(null);
  const [shapeIndex, setShapeIndex] = useState(0);
  const indexRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const styles = getComputedStyle(document.documentElement);
    const lo = parseOklch(styles.getPropertyValue("--point-lo"));
    const hi = parseOklch(styles.getPropertyValue("--point-hi"));
    const lime = styles.getPropertyValue("--color-lime").trim() || "oklch(89% 0.19 126)";
    const ink = styles.getPropertyValue("--color-rule-2").trim();
    const buckets = Array.from({ length: 8 }, (_, i) => {
      const t = i / 7;
      return `oklch(${lo[0] + (hi[0] - lo[0]) * t}% ${lo[1] + (hi[1] - lo[1]) * t} ${lo[2] + (hi[2] - lo[2]) * t})`;
    });

    let shapes = [];
    let current = [];
    let from = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let visible = true;
    let pointer = { x: 0, y: 0 };
    let shapeStart = performance.now();
    let morphing = false;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const t = time / 1000;
      const yaw = reduceMotion ? -0.35 : Math.sin(t * 0.22) * 0.55 + pointer.x * 0.12;
      const pitch = -0.18 + (reduceMotion ? 0 : pointer.y * 0.08);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);
      const scale = Math.min(width, height) * 0.4;
      const sweep = reduceMotion ? 0.15 : ((t % 7) / 7) * 2.8 - 1.4;

      // Morph from the previous shape to the current one
      const elapsed = time - shapeStart;
      const progress = morphing ? Math.min(elapsed / MORPH_MS, 1) : 1;
      const eased = easeInOut(progress);
      if (morphing && progress >= 1) morphing = false;
      const target = shapes[indexRef.current];

      let calloutPoint = null;
      for (let i = 0; i < POINT_COUNT; i++) {
        const a = from[i];
        const b = target[i];
        const x = a[0] + (b[0] - a[0]) * eased;
        const y = a[1] + (b[1] - a[1]) * eased;
        const z = a[2] + (b[2] - a[2]) * eased;
        current[i] = [x, y, z];

        const rx = x * cosY + z * sinY;
        const rz = -x * sinY + z * cosY;
        const ry = y * cosX - rz * sinX;
        const depth = y * sinX + rz * cosX;
        const perspective = 3.2 / (3.2 + depth);
        const sx = width / 2 + rx * scale * perspective;
        const sy = height / 2 + ry * scale * perspective;

        const near = Math.max(0, Math.min(1, (0.6 - depth) / 1.2));
        const swept = Math.abs(rx - sweep) < 0.07;
        ctx.fillStyle = swept ? buckets[7] : buckets[Math.round(near * 6)];
        const size = (swept ? 1.9 : 1.35) * perspective;
        ctx.fillRect(sx, sy, size, size);

        if (i === 17) calloutPoint = [sx, sy];
      }

      // One measured point, marked in lime with a leader to its label
      if (calloutPoint && !morphing) {
        const [px, py] = calloutPoint;
        ctx.fillStyle = lime;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px, Math.max(18, py - 70));
        ctx.stroke();
      }
    };

    const loop = (time) => {
      if (!running) return;
      if (!morphing && time - shapeStart > HOLD_MS + MORPH_MS) {
        from = current.map((point) => [...point]);
        indexRef.current = (indexRef.current + 1) % shapes.length;
        setShapeIndex(indexRef.current);
        shapeStart = time;
        morphing = true;
      }
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduceMotion || !visible || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    const init = () => {
      shapes = buildShapes();
      from = shapes[0].map((point) => [...point]);
      current = shapes[0].map((point) => [...point]);
      resize();
      if (reduceMotion) draw(performance.now());
      else start();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    observer.observe(canvas);

    const onResize = () => {
      resize();
      if (reduceMotion) draw(performance.now());
    };
    const onPointer = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: (event.clientX - rect.left) / rect.width - 0.5, y: (event.clientY - rect.top) / rect.height - 0.5 };
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    // Wait for the font so the glyph shapes sample the real typeface
    (document.fonts?.ready || Promise.resolve()).then(init);

    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    onShapeChange?.(ASSET_SHAPES[shapeIndex]);
  }, [shapeIndex, onShapeChange]);

  const shape = ASSET_SHAPES[shapeIndex];
  const count = counts[shape.category];

  return (
    <div className="relative h-full w-full">
      <canvas ref={canvasRef} className="h-full w-full [mask-image:radial-gradient(closest-side,#000_66%,transparent)]" aria-hidden="true" />
      <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-center whitespace-nowrap" aria-live="polite">
        <p className="text-[0.95rem] text-ink">{shape.label}</p>
        <p className="num text-xs text-steel">
          {shape.detail}
          {typeof count === "number" && count > 0 && <span className="ml-2 text-lime">{count} listed</span>}
        </p>
      </div>
    </div>
  );
};

export default AssetCloud;
