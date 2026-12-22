import Link from "next/link";
import { Button } from "@/components/ui/button";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SearchBar from "@/components/shared/SearchBar";

export const metadata = { title: "Page not found" };

// 404: the scanner found nothing at this address
export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="shell flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <p className="num text-[clamp(5rem,3rem+10vw,10rem)] leading-none font-extralight text-steel">
          4<span className="text-lime">0</span>4
        </p>
        <h1 className="mt-6 text-4xl">Nothing found at this address</h1>
        <p className="mt-3 max-w-md text-ink-2">The page may have moved, or the product is no longer listed. Try a search instead.</p>
        <div className="mt-8 w-full max-w-lg">
          <SearchBar />
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button render={<Link href="/" />}>Back to home</Button>
          <Button variant="outline" render={<Link href="/products" />}>Explore products</Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
