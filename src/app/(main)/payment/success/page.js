import { Suspense } from "react";
import PaymentSuccess from "@/components/checkout/PaymentSuccess";

export const metadata = { title: "Payment confirmed" };

export default function PaymentSuccessPage() {
  return (
    <div className="shell py-16 md:py-24">
      <Suspense>
        <PaymentSuccess />
      </Suspense>
    </div>
  );
}
