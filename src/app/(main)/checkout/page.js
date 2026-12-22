import { Suspense } from "react";
import CheckoutView from "@/components/checkout/CheckoutView";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  return (
    <div className="shell py-12 md:py-16">
      <h1 className="mb-8 text-[clamp(2.2rem,1.6rem+2.4vw,3.2rem)]">Checkout</h1>
      <Suspense>
        <CheckoutView user={user} />
      </Suspense>
    </div>
  );
}
