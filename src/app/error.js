"use client";

import Link from "next/link";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

// Shown when a page fails to render; "Try again" re-runs it
export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="shell flex min-h-[70vh] items-center justify-center py-20">
      <div className="ticks max-w-xl bg-paper-2/60 p-8 text-center">
        <TriangleAlert className="mx-auto size-10 text-warn" />
        <h1 className="mt-4 text-4xl">Something went wrong</h1>
        <p className="mt-3 text-ink-2">This page could not be loaded. It may be a temporary problem with the connection or the server.</p>
        {error?.digest && <p className="num mt-2 text-xs text-steel">Reference {error.digest}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button variant="outline" render={<Link href="/" />}>Back to home</Button>
        </div>
      </div>
    </div>
  );
}
