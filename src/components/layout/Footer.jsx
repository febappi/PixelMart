import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, GitHubIcon, LinkedInIcon, XIcon } from "@/components/shared/SocialIcons";
import { SITE } from "@/lib/constants";
import Logo from "./Logo";

const columns = [
  {
    title: "Marketplace",
    links: [
      { href: "/products", label: "Explore products" },
      { href: "/products?sort=popular", label: "Best selling" },
      { href: "/products?sort=newest", label: "Recently added" },
      { href: "/compare", label: "Compare products" },
      { href: "/become-seller", label: "Become a seller" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/", label: "Home" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms and conditions" },
    ],
  },
];

const socials = [
  { href: "https://x.com/FozleElaheBappi", label: "PixelMart on X", Icon: XIcon },
  { href: "https://github.com/febappi", label: "PixelMart on GitHub", Icon: GitHubIcon },
  { href: "https://www.linkedin.com/in/febappi", label: "PixelMart on LinkedIn", Icon: LinkedInIcon },
  { href: "https://www.facebook.com/febappi", label: "PixelMart on Facebook", Icon: FacebookIcon },
];

const contacts = [
  { Icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  { Icon: Phone, label: "Phone", value: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, "")}` },
  { Icon: MapPin, label: "Location", value: SITE.address },
];

const ContactRow = ({ Icon, label, value }) => (
  <>
    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[4px] bg-paper-3 text-lime"><Icon className="size-4" aria-hidden="true" /></span>
    <span className="min-w-0">
      <span className="block text-xs text-steel">{label}</span>
      <span className="block truncate text-[0.95rem] text-ink">{value}</span>
    </span>
  </>
);

const Footer = () => (
  <footer className="relative mt-auto overflow-hidden border-t border-rule bg-paper">
    <div className="shell relative z-10 pt-12 md:pt-16">
      <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr] lg:gap-12">
        <div className="flex flex-col items-center text-center md:col-span-2 lg:col-span-1 lg:items-start lg:text-left">
          <Logo />
          <p className="mt-4 max-w-sm text-ink-2">
            Templates, UI kits, code, graphics and <span className="whitespace-nowrap">e-books</span> by independent creators. Every file is checked before it is listed.
          </p>
          <ul className="mt-6 flex gap-3">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-rule-2 text-ink-2 transition-[color,border-color,transform] hover:-translate-y-0.5 hover:border-lime hover:text-lime"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-6 border-y border-rule py-8 md:col-span-2 md:text-center lg:col-span-2 lg:gap-12 lg:border-0 lg:py-0 lg:text-left">
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="text-base font-normal text-ink" style={{ letterSpacing: 0 }}>{column.title}</h2>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-1.5 text-[0.95rem] text-ink-2 transition-colors hover:text-lime">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="md:col-span-2 lg:col-span-1">
          <h2 className="sr-only text-base font-normal text-ink lg:not-sr-only" style={{ letterSpacing: 0 }}>Contact</h2>
          <ul className="grid gap-2 md:grid-cols-3 lg:mt-3 lg:grid-cols-1">
            {contacts.map(({ href, ...contact }) => (
              <li key={contact.label}>
                {href ? (
                  <a href={href} className="group flex items-center gap-3 rounded-[4px] border border-rule p-2 transition-colors hover:border-lime">
                    <ContactRow {...contact} />
                    <ArrowRight className="ml-auto size-4 shrink-0 text-steel transition-colors group-hover:text-lime" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="flex items-center gap-3 rounded-[4px] border border-rule p-2"><ContactRow {...contact} /></span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-col items-center gap-2 border-t border-rule py-6 text-center text-sm text-steel sm:flex-row sm:justify-between sm:text-left md:mt-14">
        <p>Copyright {new Date().getFullYear()} PixelMart. All rights reserved.</p>
        {/* Room for the chat bubble, which rests in this corner */}
        <p className="flex gap-5 sm:pr-20">
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
        </p>
      </div>
    </div>

    <p
      className="pointer-events-none -mb-[0.27em] bg-linear-to-b from-paper-3 to-paper bg-clip-text text-center text-[21.5vw] leading-none font-semibold tracking-[-0.05em] text-transparent select-none"
      style={{ fontVariationSettings: '"SHRP" 100' }}
      aria-hidden="true"
    >
      PixelMart
    </p>
  </footer>
);

export default Footer;
