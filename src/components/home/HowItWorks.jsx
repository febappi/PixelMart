import { Download, FileSearch, ScanSearch, ShieldCheck } from "lucide-react";
import Reveal from "@/components/shared/Reveal";

const steps = [
  { icon: ScanSearch, title: "Find", text: "Search by name, software or file type, or describe it to the AI scanner." },
  { icon: FileSearch, title: "Inspect", text: "Every listing shows its format, size, previews, update date and verified reviews." },
  { icon: ShieldCheck, title: "Pay", text: "Checkout runs on Stripe and is confirmed by our server before access opens." },
  { icon: Download, title: "Download", text: "Your files stay in My Purchases, ready to download again at any time." },
];

// A path across four stops, joined by one hairline
const HowItWorks = () => (
  <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
    <span className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-rule-2 md:block" aria-hidden="true" />
    {steps.map((step, index) => (
      <Reveal as="li" key={step.title} delay={index * 0.08} className="relative">
        <span className="relative z-10 inline-flex size-12 items-center justify-center rounded-full border border-rule-2 bg-paper text-ink">
          <step.icon className="size-5" aria-hidden="true" />
        </span>
        <p className="num mt-5 text-sm text-steel">Step {index + 1}</p>
        <h3 className="mt-1 text-2xl">{step.title}</h3>
        <p className="mt-2 text-ink-2">{step.text}</p>
      </Reveal>
    ))}
  </ol>
);

export default HowItWorks;
