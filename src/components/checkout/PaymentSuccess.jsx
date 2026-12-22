"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import DownloadButton from "@/components/buyer/DownloadButton";
import { useCart } from "@/components/providers/CartProvider";
import EmptyState from "@/components/shared/EmptyState";
import ScanLoader from "@/components/shared/ScanLoader";
import { apiFetch } from "@/lib/api";
import { formatMoneyExact, orderNumber } from "@/lib/format";

// After Stripe, the server confirms the session with Stripe before anything unlocks
const PaymentSuccess = () => {
  const router = useRouter();
  const params = useSearchParams();
  const sessionId = params.get("session_id");
  const { removeMany } = useCart();
  const [state, setState] = useState({ status: "checking", order: null, error: "" });

  useEffect(() => {
    if (!sessionId) return undefined;
    let cancelled = false;
    let attempts = 0;
    const check = async () => {
      attempts += 1;
      try {
        const result = await apiFetch(`/payments/verify?session_id=${encodeURIComponent(sessionId)}`, { auth: true });
        if (cancelled) return;
        if (result.status === "paid") {
          removeMany(result.order.items.map((item) => String(item.productId)));
          setState({ status: "paid", order: result.order, error: "" });
        } else if (result.status === "failed") {
          router.replace(`/payment/failed?order=${result.order._id}`);
        } else if (attempts < 6) {
          setTimeout(check, 2000);
        } else {
          setState({ status: "pending", order: result.order, error: "" });
        }
      } catch (error) {
        if (!cancelled) setState({ status: "error", order: null, error: error.message });
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [sessionId, removeMany, router]);

  if (!sessionId) return <EmptyState title="No payment to check" text="Open this page from Stripe after paying." action={<Button render={<Link href="/products" />}>Explore products</Button>} />;
  if (state.status === "checking") return <div className="flex justify-center py-24"><ScanLoader label="Confirming your payment with Stripe" /></div>;
  if (state.status === "error") return <EmptyState title="We could not confirm this payment" text={state.error} action={<Button variant="outline" render={<Link href="/dashboard/buyer/purchases" />}>Go to My purchases</Button>} />;
  if (state.status === "pending") {
    return <EmptyState title="Payment is still processing" text="Stripe has not confirmed the payment yet. It will appear in My purchases as soon as it does." action={<Button variant="outline" render={<Link href="/dashboard/buyer/purchases" />}>Go to My purchases</Button>} />;
  }

  const { order } = state;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="ticks ticks-lime bg-paper-2/60 p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-lime" />
        <h1 className="mt-4 text-4xl">Payment confirmed</h1>
        <p className="mt-2 text-ink-2">
          Order <span className="num text-ink">{orderNumber(order)}</span> · <span className="num text-ink">{formatMoneyExact(order.total)}</span>
        </p>
      </div>
      <ul className="mt-8 divide-y divide-rule border-y border-rule">
        {order.items.map((item) => (
          <li key={String(item.productId)} className="flex items-center gap-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-ink">{item.name}</p>
              <p className="text-sm text-steel">{item.fileType} · by {item.sellerName}</p>
            </div>
            <DownloadButton productId={String(item.productId)} />
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button render={<Link href="/dashboard/buyer/purchases" />}>Go to My purchases</Button>
        <Button variant="outline" render={<Link href="/products" />}>Keep browsing</Button>
      </div>
    </div>
  );
};

export default PaymentSuccess;
