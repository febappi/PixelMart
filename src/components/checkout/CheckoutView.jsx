"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Lock, ShieldCheck, TicketPercent } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/components/providers/CartProvider";
import EmptyState from "@/components/shared/EmptyState";
import { apiFetch } from "@/lib/api";
import { formatMoneyExact } from "@/lib/format";

const CouponField = ({ applied, error, checking, onApply }) => {
  const [code, setCode] = useState("");
  if (applied) {
    return (
      <p className="mt-5 flex items-center justify-between gap-3 rounded-[4px] border border-lime/30 bg-lime/5 px-3 py-2 text-sm text-ink">
        <span className="flex items-center gap-2"><TicketPercent className="size-4 text-lime" /> <span className="num">{applied.code}</span> applied</span>
        <button type="button" onClick={() => { setCode(""); onApply(""); }} className="text-ink-2 hover:text-ink">Remove</button>
      </p>
    );
  }
  return (
    <form className="mt-5" onSubmit={(event) => { event.preventDefault(); if (code.trim()) onApply(code.trim().toUpperCase()); }}>
      <label htmlFor="coupon" className="text-sm text-ink-2">Coupon code</label>
      <div className="mt-1.5 flex gap-2">
        <Input id="coupon" value={code} onChange={(event) => setCode(event.target.value)} maxLength={20} autoComplete="off" className="uppercase" aria-invalid={Boolean(error)} aria-describedby={error ? "coupon-error" : undefined} />
        <Button type="submit" variant="outline" className="h-11" disabled={checking || !code.trim()}>{checking ? "Checking…" : "Apply"}</Button>
      </div>
      {error && !checking && <p id="coupon-error" className="mt-1.5 text-sm text-danger" role="alert">{error}</p>}
    </form>
  );
};

// Checkout: the server prices the order from the database, then Express opens a Stripe Checkout session
const CheckoutView = ({ user }) => {
  const router = useRouter();
  const params = useSearchParams();
  const { items, ready, removeMany } = useCart();
  const only = params.get("items");
  const productIds = useMemo(() => (only ? only.split(",").filter(Boolean) : items.map((item) => item._id)), [only, items]);
  const [coupon, setCoupon] = useState("");
  const idsKey = productIds.join(",");
  const requestKey = `${idsKey}|${coupon}`;
  const [summary, setSummary] = useState({ key: null, data: null, error: null });
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  useEffect(() => {
    if (!ready || !idsKey) return undefined;
    let cancelled = false;
    apiFetch("/orders/summary", { method: "POST", auth: true, body: { productIds: idsKey.split(","), couponCode: coupon } })
      .then((data) => !cancelled && setSummary({ key: requestKey, data, error: null }))
      .catch((error) => !cancelled && setSummary({ key: requestKey, data: null, error }));
    return () => {
      cancelled = true;
    };
  }, [ready, idsKey, coupon, requestKey]);

  const pay = async () => {
    setPaying(true);
    setPayError("");
    try {
      const { url } = await apiFetch("/orders/checkout", { method: "POST", auth: true, body: { productIds, couponCode: summary.data?.coupon?.code } });
      window.location.assign(url);
    } catch (error) {
      setPayError(error.status === 503 ? "Payments are not set up on this server yet. Please try again later." : error.message);
      setPaying(false);
      if (error.code === "coupon") setCoupon("");
    }
  };

  // Takes out what cannot be bought and carries on with the rest
  const removeBlocked = (blocked) => {
    removeMany(blocked);
    const rest = productIds.filter((id) => !blocked.includes(id));
    if (only) router.replace(rest.length ? `/checkout?items=${rest.join(",")}` : "/cart");
  };

  if (!ready) return <Skeleton className="h-80 w-full bg-paper-3" />;
  if (!productIds.length) {
    return <EmptyState title="Nothing to check out" text="Your cart is empty." action={<Button render={<Link href="/products" />}>Explore products</Button>} />;
  }
  const loading = summary.key !== requestKey;
  if (!loading && summary.error) {
    return (
      <EmptyState
        title="This order cannot be placed"
        text={summary.error.message}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            {summary.error.data?.blocked?.length > 0 && (
              <Button onClick={() => removeBlocked(summary.error.data.blocked)}>
                {summary.error.data.blocked.length < productIds.length ? "Remove and continue" : "Remove from cart"}
              </Button>
            )}
            <Button variant="outline" render={<Link href="/cart" />}>Back to cart</Button>
          </div>
        }
      />
    );
  }

  // While a coupon is being checked, the last prices stay on screen
  const data = summary.key?.startsWith(`${idsKey}|`) ? summary.data : null;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section aria-labelledby="items-title">
        <h2 id="items-title" className="text-xl">Products</h2>
        {!data ? (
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
                  <p className="num text-ink">{formatMoneyExact(item.listPrice)}</p>
                  {item.listPrice < item.regularPrice && <p className="num text-sm text-steel line-through">{formatMoneyExact(item.regularPrice)}</p>}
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
        {!data ? (
          <Skeleton className="mt-5 h-32 w-full bg-paper-3" />
        ) : (
          <dl className="mt-5 space-y-2.5">
            <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="num">{formatMoneyExact(data.subtotal)}</dd></div>
            {data.discount > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="num text-lime">−{formatMoneyExact(data.discount)}</dd></div>}
            {data.coupon && <div className="flex justify-between"><dt className="text-ink-2">Coupon <span className="num">{data.coupon.code}</span></dt><dd className="num text-lime">−{formatMoneyExact(data.coupon.amount)}</dd></div>}
            <div className="flex justify-between border-t border-rule-2 pt-3"><dt>Final amount</dt><dd className="num text-[2rem] leading-none font-extralight">{formatMoneyExact(data.total)}</dd></div>
          </dl>
        )}
        {data && <CouponField applied={data.coupon} error={data.couponError} checking={loading} onApply={setCoupon} />}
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
