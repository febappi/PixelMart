import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/layout/Logo";

const facts = [
  { value: "90%", label: "of each sale goes to the creator" },
  { value: "Stripe", label: "checkout, verified by our server" },
  { value: "Private", label: "files, downloadable only after purchase" },
];

// Login and register: the form on one side, a quiet panel of facts on the other
export default function AuthLayout({ children }) {
  return (
    <main className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-ink-2 hover:text-ink">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</div>
      </div>
      <aside className="relative hidden overflow-hidden border-l border-rule bg-paper-2/60 lg:flex lg:flex-col lg:justify-end lg:p-12">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(var(--color-rule-2)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent_75%)]" aria-hidden="true" />
        <div className="relative">
          <p className="max-w-sm text-3xl leading-tight text-ink" style={{ fontVariationSettings: '"SHRP" 100' }}>
            Templates, kits, code and books, checked before they are listed.
          </p>
          <dl className="mt-10 grid gap-4">
            {facts.map((fact) => (
              <div key={fact.label} className="ticks flex items-baseline gap-4 px-4 py-3">
                <dt className="num w-24 shrink-0 text-xl text-lime">{fact.value}</dt>
                <dd className="text-ink-2">{fact.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </main>
  );
}
