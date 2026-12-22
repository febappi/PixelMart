import { Suspense } from "react";
import PaymentCancelled from "@/components/checkout/PaymentCancelled";

export const metadata = { title: "Payment cancelled" };

export default function PaymentCancelledPage() {
  return (
    <div className="shell py-16 md:py-24">
      <Suspense>
        <PaymentCancelled />
      </Suspense>
    </div>
  );
}
