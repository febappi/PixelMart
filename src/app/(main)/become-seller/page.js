import Link from "next/link";
import { ArrowRight, BadgeCheck, FileUp, LineChart, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import EarningsCalculator from "@/components/home/EarningsCalculator";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { dashboardPaths } from "@/lib/roles";
import { getSessionUser } from "@/lib/session";

export const metadata = {
  title: "Become a Seller",
  description: "Apply to sell templates, UI kits, code, graphics, fonts and e-books on PixelMart and keep 90% of every sale.",
};

const steps = [
  { icon: BadgeCheck, title: "Apply", text: "Tell us your store name, what you make and how to reach you." },
  { icon: FileUp, title: "List products", text: "Once approved, upload files privately and add previews, tags and prices." },
  { icon: LineChart, title: "Get reviewed", text: "Our team checks each listing before it goes live, so buyers trust what they see." },
  { icon: Wallet, title: "Earn", text: "Keep 90% of every sale and follow sales, earnings and reviews in your dashboard." },
];

const requirements = [
  "Original work you own or have the right to sell",
  "Files in a permitted format, up to 4 MB each",
  "Clear previews and an honest description",
  "A working phone number for our team",
];

export default async function BecomeSellerPage() {
  const user = await getSessionUser();
  const cta = !user
    ? { href: "/login?redirect=/dashboard/buyer/become-seller", label: "Log in to apply" }
    : user.role === "buyer"
      ? { href: "/dashboard/buyer/become-seller", label: "Start your application" }
      : user.role === "seller"
        ? { href: dashboardPaths.seller, label: "Go to your seller dashboard" }
        : { href: dashboardPaths.admin, label: "Review seller applications" };

  return (
    <>
      <section className="border-b border-rule">
        <div className="shell grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <h1 className="text-[clamp(2.6rem,1.8rem+3.4vw,4.4rem)]">Sell what you make to people who need it.</h1>
            <p className="mt-6 max-w-lg text-lg text-ink-2">
              PixelMart is a marketplace for independent creators. Apply once, list your work after approval, and keep 90% of every sale.
            </p>
            <Button size="lg" className="mt-8" render={<Link href={cta.href} />}>
              {cta.label} <ArrowRight data-icon="inline-end" />
            </Button>
            {!user && <p className="mt-3 text-sm text-steel">No account yet? <Link href="/register?redirect=/dashboard/buyer/become-seller" className="text-lime hover:underline">Register first</Link>.</p>}
          </div>
          <Reveal>
            <EarningsCalculator />
          </Reveal>
        </div>
      </section>

      <section className="shell py-20">
        <SectionHeading title="How selling works" lead="From application to first sale in four steps." />
        <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Reveal as="li" key={step.title} delay={index * 0.06} className="ticks bg-paper-2/60 p-6">
              <step.icon className="size-6 text-lime" />
              <p className="num mt-5 text-sm text-steel">Step {index + 1}</p>
              <h3 className="mt-1 text-2xl">{step.title}</h3>
              <p className="mt-2 text-ink-2">{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="border-t border-rule py-20">
        <div className="shell grid gap-10 lg:grid-cols-2">
          <SectionHeading title="What we look for" lead="Applications are reviewed by a PixelMart admin. If one is not approved, you will see the reason and can apply again." />
          <ul className="space-y-3">
            {requirements.map((item) => (
              <li key={item} className="flex items-center gap-3 rounded-[4px] border border-rule px-4 py-3.5 text-ink">
                <BadgeCheck className="size-5 shrink-0 text-lime" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
