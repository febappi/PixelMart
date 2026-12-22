import { Clock, Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "@/components/shared/ContactForm";
import { SITE } from "@/lib/constants";

export const metadata = { title: "Contact", description: "Get in touch with the PixelMart team." };

const channels = [
  { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  { icon: Phone, label: "Phone", value: SITE.phone, href: `tel:${SITE.phone.replace(/\s/g, "")}` },
  { icon: MapPin, label: "Office", value: SITE.address },
  { icon: Clock, label: "Hours", value: "Sunday to Thursday, 10:00 to 18:00" },
];

export default function ContactPage() {
  return (
    <div className="shell grid gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <h1 className="text-[clamp(2.6rem,1.8rem+3vw,4rem)]">Talk to us</h1>
        <p className="mt-5 max-w-md text-lg text-ink-2">Questions about a purchase, a payment or selling on PixelMart? We usually reply within one working day.</p>
        <ul className="mt-10 space-y-3">
          {channels.map((channel) => (
            <li key={channel.label} className="flex items-center gap-4 rounded-[4px] border border-rule px-4 py-3.5">
              <channel.icon className="size-5 shrink-0 text-lime" />
              <div>
                <p className="text-sm text-steel">{channel.label}</p>
                {channel.href ? <a href={channel.href} className="text-ink hover:text-lime">{channel.value}</a> : <p className="text-ink">{channel.value}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="ticks h-fit bg-paper-2/60 p-6 md:p-8">
        <h2 className="mb-6 text-2xl">Send a message</h2>
        <ContactForm />
      </div>
    </div>
  );
}
