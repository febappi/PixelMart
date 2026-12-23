"use client";

import { LogoMark } from "@/components/layout/Logo";
import "./globals.css";

// Last-resort error page, used only if the root layout itself fails
export default function GlobalError({ reset }) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen items-center justify-center bg-paper p-6 text-ink">
        <div className="max-w-md text-center">
          <LogoMark className="mx-auto mb-6 size-14" />
          <h1 className="text-4xl">PixelMart is having trouble</h1>
          <p className="mt-3 text-ink-2">Please try again in a moment.</p>
          <button type="button" onClick={reset} className="mt-8 rounded-full bg-lime px-6 py-2.5 text-lime-ink">
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
