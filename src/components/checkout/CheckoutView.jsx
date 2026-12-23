"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/components/providers/CartProvider";
import EmptyState from "@/components/shared/EmptyState";
import { apiFetch } from "@/lib/api";
import { formatMoneyExact } from "@/lib/format";

// Checkout: the server prices the order from the database, then Express opens a Stripe Checkout session
const CheckoutView = ({ user }) => {
  const params = useSearchParams();
  const { items, ready, removeMany } = useCart();
  const only = params.get("items");
  const productIds = useMemo(() => (only ? only.split(",").filter(Boolean) : items.map((item) => item._id)), [only, items]);
  const idsKey = productIds.join(",");
  const [summary, setSummary] = useState({ key: null, data: null, error: null });
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  useEffect(() => {
    if (!ready || !idsKey) return undefined;
    let cancelled = false;
    apiFetch("/orders/summary", { method: "POST", auth: true, body: { productIds: idsKey.split(",") } })
      .then((data) => !cancelled && setSummary({ key: idsKey, data, error: null }))
      .catch((error) => !cancelled && setSummary({ key: idsKey, data: null, error }));
    return () => {
      cancelled = true;
    };
  }, [ready, idsKey]);

  const pay = async () => {
    setPaying(true);
    setPayError("");
    try {
      const { url } = await apiFetch("/orders/checkout", { method: "POST", auth: true, body: { productIds } });
      window.location.assign(url);
    } catch (error) {
      setPayError(error.status === 503 ? "Payments are not set up on this server yet. Please try again later." : error.message);
      setPaying(false);
    }
  };

  if (!ready) return <Skeleton className="h-80 w-full bg-paper-3" />;
  if (!productIds.length) {
    return <EmptyState title="Nothing to check out" text="Your cart is empty." action={<Button render={<Link href="/products" />}>Explore products</Button>} />;
  }
  const loading = summary.key !== idsKey;
  if (!loading && summary.error) {
    return (
      <EmptyState
        title="This order cannot be placed"
        text={summary.error.message}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="outline" render={<Link href="/cart" />}>Back to cart</Button>
            {summary.error.status === 409 && /already own|your own/.test(summary.error.message) && (
              <Button variant="ghost" onClick={() => removeMany(productIds)}>Remove these from cart</Button>
            )}
          </div>
        }
      />
    );
  }

  const data = summary.data;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section aria-labelledby="items-title">
        <h2 id="items-title" className="text-xl">Products</h2>
        {loading ? (
          <div className="mt-4 space-y-3">{productIds.map((id) => <Skeleton key={id} className="h-20 w-full bg-paper-3" />)}</div>
        ) : (
          <ul className="mt-4 divide-y divide-rule border-y border-rule">
            {data.items.map((item) => (
              <li key={String(item.productId)} className="flex items-center gap-4 py-4">
                <span className="relative h-14 w-18 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                  {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="72px" className="object-cover" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-ink">{item.name}</p>
                  <p className="text-sm text-steel">{item.category} · {item.fileType} · by {item.sellerName}</p>
                </div>
                <div className="text-right">
                  <p className="num text-ink">{formatMoneyExact(item.price)}</p>
                  {item.price < item.regularPrice && <p className="num text-sm text-steel line-through">{formatMoneyExact(item.regularPrice)}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 flex items-start gap-2 text-sm text-ink-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-lime" />
          Downloads unlock as soon as Stripe confirms your payment. Receipts go to {user.email}.
        </p>
      </section>

      <aside className="ticks h-fit bg-paper-2/60 p-6" aria-labelledby="summary-title">
        <h2 id="summary-title" className="text-xl">Order summary</h2>
        {loading ? (
          <Skeleton className="mt-5 h-32 w-full bg-paper-3" />
        ) : (
          <dl className="mt-5 space-y-2.5">
            <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="num">{formatMoneyExact(data.subtotal)}</dd></div>
            {data.discount > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="num text-lime">−{formatMoneyExact(data.discount)}</dd></div>}
            <div className="flex justify-between border-t border-rule-2 pt-3"><dt>Final amount</dt><dd className="num text-[2rem] leading-none font-extralight">{formatMoneyExact(data.total)}</dd></div>
          </dl>
        )}
        {payError && <p className="mt-4 text-sm text-danger" role="alert">{payError}</p>}
        <Button size="lg" className="mt-6 w-full" onClick={pay} disabled={loading || paying}>
          <Lock data-icon="inline-start" /> {paying ? "Opening Stripe…" : "Pay with Stripe"}
        </Button>
        <p className="mt-3 text-center text-sm text-steel">You will finish paying on Stripe&apos;s secure page.</p>
      </aside>
    </div>
  );
};

export default CheckoutView;
