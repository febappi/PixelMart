import { BadgeCheck, FileCheck2, Percent, Zap } from "lucide-react";
import Reveal from "@/components/shared/Reveal";

const reasons = [
  { icon: BadgeCheck, title: "Secure purchases", proof: "Stripe", text: "Payments run through Stripe and are verified by our server. We never store card details." },
  { icon: Zap, title: "Instant downloads", proof: "Anytime", text: "Access opens the moment payment is confirmed. Files are private and only paying buyers can download them." },
  { icon: Percent, title: "Creator-friendly selling", proof: "90%", text: "Creators keep 90% of every sale and get dashboards for products, sales, earnings and reviews." },
  { icon: FileCheck2, title: "Transparent product information", proof: "Checked", text: "Format, file size, tags, previews and the last update are on every listing, with reviews from verified buyers only." },
];

const WhyPixelMart = () => (
  <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
    {reasons.map((reason, index) => (
      <Reveal as="li" key={reason.title} delay={(index % 2) * 0.06}>
        <div className="card-lift spot ticks flex h-full flex-col bg-paper-2/50 p-5 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex size-12 items-center justify-center rounded-[4px] border border-lime/40 text-lime">
              <reason.icon className="size-6" aria-hidden="true" />
            </span>
            <span className="num text-2xl font-extralight text-lime md:text-4xl">{reason.proof}</span>
          </div>
          <h3 className="mt-5 text-2xl md:mt-8">{reason.title}</h3>
          <p className="mt-2.5 text-ink-2 md:max-w-md">{reason.text}</p>
        </div>
      </Reveal>
    ))}
  </ul>
);

export default WhyPixelMart;
