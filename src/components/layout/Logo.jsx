import Link from "next/link";
import { cn } from "@/lib/utils";

// The mark: a 3 x 3 grid of measured points with one found in lime
export const LogoMark = ({ className }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6", className)}>
    {[4, 12, 20].flatMap((y) =>
      [4, 12, 20].map((x) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={x === 20 && y === 4 ? 3 : 1.8} fill={x === 20 && y === 4 ? "var(--color-lime)" : "var(--color-ink-2)"} />
      )),
    )}
  </svg>
);

const Logo = ({ className, href = "/" }) => (
  <Link href={href} className={cn("inline-flex items-center gap-2.5 text-ink", className)} aria-label="PixelMart home">
    <LogoMark />
    <span className="text-[1.15rem] font-normal tracking-[-0.02em]" style={{ fontVariationSettings: '"SHRP" 100' }}>
      PixelMart
    </span>
  </Link>
);

export default Logo;
