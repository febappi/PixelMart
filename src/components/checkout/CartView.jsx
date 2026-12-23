"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/components/providers/CartProvider";
import EmptyState from "@/components/shared/EmptyState";
import Price from "@/components/shared/Price";
import { finalPrice, formatMoneyExact } from "@/lib/format";

const CartView = () => {
  const { items, ready, removeItem, clear } = useCart();
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const total = items.reduce((sum, item) => sum + finalPrice(item), 0);

  if (!ready) return <Skeleton className="h-64 w-full bg-paper-3" />;
  if (!items.length) {
    return <EmptyState icon={ShoppingBag} title="Your cart is empty" text="Add products from their pages and they will wait here." action={<Button render={<Link href="/products" />}>Explore products</Button>} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div>
        <ul className="divide-y divide-rule border-y border-rule">
          {items.map((item) => (
            <li key={item._id} className="flex items-center gap-4 py-4">
              <Link href={`/products/${item._id}`} className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="80px" className="object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item._id}`} className="line-clamp-1 text-ink hover:text-lime">{item.name}</Link>
                <p className="text-sm text-steel">{item.categoryName} · {item.fileType} · by {item.sellerName}</p>
              </div>
              <Price price={item.price} discountPrice={item.discountPrice} size="text-base" />
              <Button variant="ghost" size="icon" onClick={() => removeItem(item._id)} aria-label={`Remove ${item.name} from cart`}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" className="mt-4" onClick={clear}>Empty cart</Button>
      </div>

      <aside className="ticks h-fit bg-paper-2/60 p-6">
        <h2 className="text-xl">Summary</h2>
        <dl className="mt-5 space-y-2.5">
          <div className="flex justify-between"><dt className="text-ink-2">Items</dt><dd className="num">{items.length}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="num">{formatMoneyExact(subtotal)}</dd></div>
          {subtotal - total > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="num text-lime">−{formatMoneyExact(subtotal - total)}</dd></div>}
          <div className="flex justify-between border-t border-rule-2 pt-3"><dt>Total</dt><dd className="num text-2xl font-extralight">{formatMoneyExact(total)}</dd></div>
        </dl>
        <Button size="lg" className="mt-6 w-full" render={<Link href="/checkout" />}>Continue to checkout</Button>
        <p className="mt-3 text-center text-sm text-steel">Prices are checked again on the next step.</p>
      </aside>
    </div>
  );
};

export default CartView;
