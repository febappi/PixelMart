import LegalPage from "@/components/legal/LegalPage";
import { SITE } from "@/lib/constants";

export const metadata = { title: "Terms of Service" };

const sections = [
  { id: "accounts", title: "Accounts", body: [
    "You need an account to buy, review or sell. Every new account is a buyer account. Keep your password safe; you are responsible for activity on your account.",
    "Admins may block an account that breaks these terms. A blocked account cannot log in, buy, sell or download until it is unblocked.",
  ] },
  { id: "buying", title: "Buying and licences", body: [
    "When your payment is confirmed you get a personal licence to download and use the product as its description allows. You may not resell or share the files themselves.",
    "Prices are set by sellers and confirmed by our server at checkout. A product can only be bought once per account.",
  ] },
  { id: "refunds", title: "Refunds", body: [
    "Digital products are delivered at once, so sales are final unless the file is broken or does not match its description. Contact us within 14 days and we will look into it.",
  ] },
  { id: "selling", title: "Selling", body: [
    "Sellers must be approved before listing products, and every product is reviewed before it is published. You must own the work you sell or have the right to sell it.",
    "PixelMart keeps a 10% commission on each sale. The remaining 90% is the seller's earning.",
  ] },
  { id: "reviews", title: "Reviews", body: [
    "Only buyers with a paid order can review a product, once per product. Reviews must be honest and respectful; admins may remove reviews that are not.",
  ] },
  { id: "content", title: "Prohibited content", body: [
    "Products may not contain malware, stolen work, illegal content or anything that harms other people. Listings that break this rule are removed.",
  ] },
  { id: "liability", title: "Liability", body: [
    "PixelMart is a marketplace that connects buyers and independent sellers. Sellers are responsible for their products. We work to keep the platform available but cannot promise it will never be interrupted.",
  ] },
  { id: "contact", title: "Contact", body: [`Questions about these terms can be sent to ${SITE.email}.`] },
];

export default function TermsPage() {
  return <LegalPage title="Terms of service" updated="1 December 2026" intro="These terms apply to everyone who uses PixelMart: buyers, sellers and admins." sections={sections} />;
}
