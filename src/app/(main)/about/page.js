import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import HowItWorks from "@/components/home/HowItWorks";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { publicFetch } from "@/lib/server-api";

export const metadata = { title: "About", description: "Why PixelMart exists and how it works for buyers and creators." };

const principles = [
  { title: "Inspect before you buy", text: "Every listing shows its format, file size, previews, tags and last update. No guessing what is inside the download." },
  { title: "Reviewed by people", text: "New sellers and new products are checked by our admins before anything goes live." },
  { title: "Fair to creators", text: "Creators keep 90% of each sale. The 10% commission runs the platform, payments and storage." },
  { title: "Honest reviews", text: "Only buyers who paid for a product can review it, and sellers cannot review their own work." },
];

export default async function AboutPage() {
  const stats = await publicFetch("/stats/home");
  const figures = [
    { label: "Approved products", value: stats?.products },
    { label: "Creators selling", value: stats?.creators },
    { label: "Products sold", value: stats?.sales },
  ].filter((figure) => typeof figure.value === "number");

  return (
    <>
      <section className="border-b border-rule">
        <div className="shell py-16 md:py-24">
          <h1 className="max-w-3xl text-[clamp(2.6rem,1.8rem+3.4vw,4.4rem)]">A marketplace where you can see what you are buying.</h1>
          <p className="mt-6 max-w-2xl text-lg text-ink-2">
            PixelMart connects independent designers, developers and writers with people who need good digital assets. Website templates, UI kits, source code, graphics, fonts, e-books and presentation templates, all checked before they are listed.
          </p>
          {figures.length > 0 && (
            <dl className="mt-12 grid max-w-2xl gap-4 sm:grid-cols-3">
              {figures.map((figure) => (
                <div key={figure.label} className="ticks px-5 py-4">
                  <dt className="text-sm text-ink-2">{figure.label}</dt>
                  <dd className="num mt-1 text-[2.2rem] leading-none font-extralight">{figure.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      <section className="shell py-20">
        <SectionHeading title="What we stand for" />
        <div className="mt-12 grid gap-px overflow-hidden rounded-[4px] border border-rule bg-rule md:grid-cols-2">
          {principles.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.05} className="bg-paper p-8">
              <h3 className="text-2xl">{item.title}</h3>
              <p className="mt-3 text-ink-2">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-rule py-20">
        <div className="shell">
          <SectionHeading title="How a purchase works" />
          <div className="mt-14"><HowItWorks /></div>
          <div className="mt-14 flex flex-wrap gap-3">
            <Button size="lg" render={<Link href="/products" />}>Explore products <ArrowRight data-icon="inline-end" /></Button>
            <Button size="lg" variant="outline" render={<Link href="/become-seller" />}>Become a seller</Button>
          </div>
        </div>
      </section>
    </>
  );
}
