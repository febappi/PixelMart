import CompareView from "@/components/explore/CompareView";

export const metadata = { title: "Compare products" };

export default function ComparePage() {
  return (
    <div className="shell py-12 md:py-16">
      <h1 className="text-[clamp(2.2rem,1.6rem+2.4vw,3.2rem)]">Compare products</h1>
      <p className="section-lead mt-3 mb-8">Up to three products side by side. The better value in each row is marked.</p>
      <CompareView />
    </div>
  );
}
