import Link from "next/link";
import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Payment Failed" };

export default function PaymentFailedPage() {
  return (
    <div className="shell py-16 md:py-24">
      <div className="ticks mx-auto max-w-xl bg-paper-2/60 p-8 text-center">
        <CircleAlert className="mx-auto size-10 text-danger" />
        <h1 className="mt-4 text-4xl">Payment failed</h1>
        <p className="mt-3 text-ink-2">Stripe could not complete the payment, so the order was not placed and you were not charged. Check your card details or try another card.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button render={<Link href="/checkout" />}>Try again</Button>
          <Button variant="outline" render={<Link href="/contact" />}>Contact support</Button>
        </div>
      </div>
    </div>
  );
}
