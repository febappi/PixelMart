import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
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
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms and conditions" },
    ],
  },
];

const socials = [
  { href: "https://x.com", label: "PixelMart on X", Icon: XIcon },
  { href: "https://github.com/febappi", label: "PixelMart on GitHub", Icon: GitHubIcon },
  { href: "https://www.linkedin.com/in/febappi", label: "PixelMart on LinkedIn", Icon: LinkedInIcon },
  { href: "https://www.facebook.com/febappi", label: "PixelMart on Facebook", Icon: FacebookIcon },
];

const Footer = () => (
  <footer className="mt-auto border-t border-rule bg-paper">
    <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
      <div className="max-w-sm">
        <Logo />
        <p className="mt-4 text-ink-2">
          A marketplace for templates, UI kits, code, graphics and e-books, made by independent creators. Every file is checked before it is listed.
        </p>
        <ul className="mt-6 flex gap-2">
          {socials.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="inline-flex size-10 items-center justify-center rounded-full border border-rule-2 text-ink-2 transition-colors hover:border-lime hover:text-lime"
              >
                <Icon className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {columns.map((column) => (
        <div key={column.title}>
          <h2 className="text-base font-normal text-ink" style={{ letterSpacing: 0 }}>{column.title}</h2>
          <ul className="mt-4 space-y-2.5">
            {column.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ink-2 transition-colors hover:text-lime">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <div>
        <h2 className="text-base font-normal text-ink" style={{ letterSpacing: 0 }}>Contact</h2>
        <ul className="mt-4 space-y-3 text-ink-2">
          <li className="flex items-start gap-2.5">
            <Mail className="mt-1 size-4 shrink-0 text-steel" />
            <a href={`mailto:${SITE.email}`} className="hover:text-lime">{SITE.email}</a>
          </li>
          <li className="flex items-start gap-2.5">
            <Phone className="mt-1 size-4 shrink-0 text-steel" />
            <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:text-lime">{SITE.phone}</a>
          </li>
          <li className="flex items-start gap-2.5">
            <MapPin className="mt-1 size-4 shrink-0 text-steel" />
            <span>{SITE.address}</span>
          </li>
        </ul>
      </div>
    </div>
    <div className="border-t border-rule">
      <div className="shell flex flex-col gap-2 py-6 text-sm text-steel sm:flex-row sm:items-center sm:justify-between">
        <p>Copyright {new Date().getFullYear()} PixelMart. All rights reserved.</p>
        <p className="flex gap-5">
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
          <Link href="/terms" className="hover:text-ink">Terms</Link>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
