import { BadgeCheck, FileCheck2, Percent, Zap } from "lucide-react";
import Reveal from "@/components/shared/Reveal";

const reasons = [
  { icon: BadgeCheck, title: "Secure purchases", text: "Payments run through Stripe and are verified by our server. We never store card details." },
  { icon: Zap, title: "Instant downloads", text: "Access opens the moment payment is confirmed. Files are private and only paying buyers can download them." },
  { icon: Percent, title: "Creator-friendly selling", text: "Creators keep 90% of every sale and get dashboards for products, sales, earnings and reviews." },
  { icon: FileCheck2, title: "Transparent product information", text: "Format, file size, tags, previews and the last update are on every listing, with reviews from verified buyers only." },
];

const WhyPixelMart = () => (
  <div className="grid gap-px overflow-hidden rounded-[4px] border border-rule bg-rule sm:grid-cols-2">
    {reasons.map((reason, index) => (
      <Reveal key={reason.title} delay={index * 0.06} className="bg-paper p-7 md:p-9">
        <reason.icon className="size-6 text-lime" aria-hidden="true" />
        <h3 className="mt-5 text-2xl">{reason.title}</h3>
        <p className="mt-3 max-w-md text-ink-2">{reason.text}</p>
      </Reveal>
    ))}
  </div>
);

export default WhyPixelMart;
