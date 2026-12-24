import LegalPage from "@/components/legal/LegalPage";
import { SITE } from "@/lib/constants";

export const metadata = { title: "Privacy policy" };

const sections = [
  { id: "collect", title: "What we collect", body: [
    "When you register we store your name, email address and, if you add one, your profile photo. Passwords are hashed by our sign-in system and never stored in plain text.",
    "When you buy, we store the order: the products, prices, date and payment status. Sellers who apply also give a store name, description, phone number and an optional portfolio link.",
  ] },
  { id: "payments", title: "Payments", body: [
    "Payments are handled by Stripe on its own secure page. PixelMart never sees or stores your card number. We keep only the Stripe transaction ID, the amount and the result, so we can confirm your order.",
  ] },
  { id: "use", title: "How we use it", body: [
    "We use your details to run your account, deliver the products you buy, show sellers their sales, and let admins review sellers, products and reviews.",
    "Product recommendations and the chat assistant use Google Gemini. It receives the text you type, plus information that is already public on PixelMart, such as product details, store names and review text without the reviewer's name. We never add your name, email or payment data, so please don't type personal details into the search or the chat.",
  ] },
  { id: "sharing", title: "What sellers and others see", body: [
    "Sellers see the buyer name on their sales and on reviews of their products. Your review, name and rating are public on the product page. We do not sell your data to anyone.",
  ] },
  { id: "storage", title: "Files and storage", body: [
    "Product files are stored privately. A download is only given to the seller who uploaded it, an admin, or a buyer with a paid order for that product.",
  ] },
  { id: "rights", title: "Your choices", body: [
    "You can change your name, photo and profile details at any time from your dashboard. To delete your account or get a copy of your data, contact us and we will reply within 30 days.",
  ] },
  { id: "contact", title: "Contact", body: [`Questions about privacy can be sent to ${SITE.email}.`] },
];

export default function PrivacyPage() {
  return <LegalPage title="Privacy policy" updated="24 December 2026" intro="This page explains what PixelMart stores about you, why, and who can see it." sections={sections} />;
}
