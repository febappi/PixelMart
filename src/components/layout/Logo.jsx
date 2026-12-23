import Link from "next/link";
import { cn } from "@/lib/utils";

// The mark: a shopping bag (mart) with a P built from square pixels (pixel).
// The same drawing is used for the favicon in src/app/icon.svg.
export const LogoMark = ({ className }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-7 shrink-0", className)}>
    <path d="M8 7.5V6a4 4 0 0 1 8 0v1.5" fill="none" stroke="var(--color-lime)" strokeWidth="2.2" />
    <path fill="var(--color-lime)" d="M2 7h20v13.5a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 20.5z" />
    <path fill="var(--color-paper)" fillRule="evenodd" d="M7.5 9.5h7v2h2V15h-2v2h-4v3.5h-3zM10.5 12v2.5h3V12z" />
  </svg>
);

const Logo = ({ className, href = "/" }) => (
  <Link href={href} className={cn("inline-flex items-center gap-2.5 text-ink", className)} aria-label="PixelMart home">
    <LogoMark />
    <span className="text-[1.2rem] font-light tracking-[-0.02em]" style={{ fontVariationSettings: '"SHRP" 100' }}>
      Pixel<span className="font-semibold">Mart</span>
    </span>
  </Link>
);

export default Logo;
