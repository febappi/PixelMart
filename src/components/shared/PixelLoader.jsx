import { cn } from "@/lib/utils";

// The letter P on a 4 by 5 pixel grid
const PIXELS = ["1110", "1001", "1110", "1000", "1000"].flatMap((row, y) => [...row].flatMap((cell, x) => (cell === "1" ? { x, y } : [])));

// The site's loading animation: the logo's bag, with its P lighting up one pixel at a time
const PixelLoader = ({ label = "Loading", className }) => (
  <div role="status" className={cn("flex flex-col items-center gap-4", className)}>
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-16 animate-[bag-bob_1.2s_ease-in-out_infinite]">
      <path d="M8 7.5V6a4 4 0 0 1 8 0v1.5" fill="none" stroke="var(--color-lime)" strokeWidth="2.2" />
      <path fill="var(--color-lime)" d="M2 7h20v13.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 20.5z" />
      {PIXELS.map(({ x, y }, index) => (
        <rect
          key={`${x}-${y}`}
          x={8.2 + x * 2.1}
          y={9.6 + y * 2.1}
          width="1.9"
          height="1.9"
          fill="var(--color-paper)"
          className="animate-[pixel-blink_1.2s_ease-in-out_infinite] motion-reduce:animate-none"
          style={{ animationDelay: `${index * 70}ms` }}
        />
      ))}
    </svg>
    <span className="text-sm text-ink-2">{label}</span>
  </div>
);

export default PixelLoader;
