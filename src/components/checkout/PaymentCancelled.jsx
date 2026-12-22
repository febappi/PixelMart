"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleSlash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

// Stripe sends people here when they leave checkout; the pending order is closed so nothing is charged
const PaymentCancelled = () => {
  const params = useSearchParams();
  const orderId = params.get("order");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!orderId || !/^[a-f\d]{24}$/i.test(orderId)) return;
    apiFetch(`/orders/${orderId}/cancel`, { method: "POST", auth: true })
      .then((data) => setMessage(data.message))
      .catch(() => {});
  }, [orderId]);

  return (
    <div className="ticks mx-auto max-w-xl bg-paper-2/60 p-8 text-center">
      <CircleSlash className="mx-auto size-10 text-steel" />
      <h1 className="mt-4 text-4xl">Payment cancelled</h1>
      <p className="mt-3 text-ink-2">{message || "You left Stripe before paying, so nothing was charged."} Your cart is still saved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button render={<Link href="/checkout" />}>Return to checkout</Button>
        <Button variant="outline" render={<Link href="/products" />}>Keep browsing</Button>
      </div>
    </div>
  );
};

export default PaymentCancelled;
