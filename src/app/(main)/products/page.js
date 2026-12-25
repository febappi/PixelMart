import ExploreFilters from "@/components/explore/ExploreFilters";
import { toQuery } from "@/lib/query";
import { publicFetch } from "@/lib/server-api";

export const metadata = {
  title: "Explore Products",
  description: "Search and filter templates, UI kits, source code, graphics, fonts, e-books and presentation templates.",
};

const ALLOWED = ["q", "category", "fileType", "minPrice", "maxPrice", "rating", "sort", "page"];

// Search, filters, sorting and pagination all come from the URL and run on the Express server
export default async function ExplorePage({ searchParams }) {
  const params = await searchParams;
  const query = Object.fromEntries(ALLOWED.map((key) => [key, typeof params[key] === "string" ? params[key] : ""]));
  const [result, categories] = await Promise.all([
    publicFetch(`/products${toQuery({ ...query, limit: 9 })}`, { revalidate: 0 }),
    publicFetch("/categories", { revalidate: 60 }),
  ]);

  return (
    <div className="shell py-10 md:py-16">
      <header className="mx-auto mb-8 max-w-2xl text-center lg:mx-0 lg:mb-10 lg:text-left">
        <h1 className="text-[clamp(2.2rem,1.6rem+2.4vw,3.4rem)]">Explore products</h1>
        <p className="section-lead mx-auto mt-3 lg:mx-0">Every listing here has been approved by our team. Combine search, filters and sorting to narrow it down.</p>
      </header>
      <ExploreFilters categories={categories || []} result={result} />
    </div>
  );
}
