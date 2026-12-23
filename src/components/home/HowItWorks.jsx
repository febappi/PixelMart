"use client";

import { Download, FileSearch, ScanSearch, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Reveal from "@/components/shared/Reveal";

const steps = [
  { icon: ScanSearch, title: "Find", text: "Search by name, software or file type, or describe it to our AI helper." },
  { icon: FileSearch, title: "Inspect", text: "Every listing shows its format, size, previews, update date and verified reviews." },
  { icon: ShieldCheck, title: "Pay", text: "Checkout runs on Stripe and is confirmed by our server before access opens." },
  { icon: Download, title: "Download", text: "Your files stay in My purchases, ready to download again at any time." },
];

// Four stops on one line. The line draws itself, then a small file travels from search to download.
const HowItWorks = () => {
  const reduce = useReducedMotion();
  return (
    <div className="relative">
      <div className="absolute top-14 right-[12.5%] left-[12.5%] hidden h-px lg:block" aria-hidden="true">
        <motion.span
          className="absolute inset-0 origin-left bg-lime/50"
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <span className="absolute -top-1 size-2 animate-[travel_5s_linear_infinite] bg-lime motion-reduce:hidden" />
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
        {steps.map((step, index) => (
          <Reveal as="li" key={step.title} delay={index * 0.08}>
            <div className="ticks spot relative flex h-full items-start gap-4 bg-paper-2/50 p-5 lg:flex-col lg:items-center lg:gap-0 lg:p-7 lg:text-center">
              <span className="relative z-10 inline-flex size-14 shrink-0 items-center justify-center rounded-[4px] bg-lime text-lime-ink">
                <step.icon className="size-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 lg:mt-6">
                <p className="num text-sm text-steel">Step {index + 1}</p>
                <h3 className="mt-0.5 text-2xl">{step.title}</h3>
                <p className="mt-2 text-ink-2">{step.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
};

export default HowItWorks;
