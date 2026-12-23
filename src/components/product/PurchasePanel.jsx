"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Download, GitCompareArrows, Heart, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/providers/CartProvider";
import { useCompare } from "@/hooks/useCompare";
import { apiFetch } from "@/lib/api";
import { downloadProduct } from "@/lib/download";
import { formatMoneyExact } from "@/lib/format";
import { dashboardPaths } from "@/lib/roles";
import { cn } from "@/lib/utils";

// Buy Now, Add to Cart, wishlist and compare, with the order summary for this product.
// Guests are sent to login and come back here afterwards.
const PurchasePanel = ({ product, user }) => {
  const router = useRouter();
  const { addItem, has } = useCart();
  const compare = useCompare();
  const [owned, setOwned] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState("");
  const isOwner = user && String(product.sellerId) === user.id;
  const isAdmin = user?.role === "admin";
  const canBuy = product.status === "approved" && !isOwner && !isAdmin;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const final = hasDiscount ? product.discountPrice : product.price;
  const loginHref = `/login?redirect=${encodeURIComponent(`/products/${product._id}`)}`;

  useEffect(() => {
    if (!user || isOwner || isAdmin) return;
    let cancelled = false;
    Promise.all([apiFetch("/orders/owned", { auth: true }), apiFetch("/users/me/wishlist", { auth: true })])
      .then(([ownedIds, wishlist]) => {
        if (cancelled) return;
        setOwned(ownedIds.includes(String(product._id)));
        setSaved(wishlist.some((item) => String(item._id) === String(product._id)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, isOwner, isAdmin, product._id]);

  const buyNow = () => {
    if (!user) return router.push(loginHref);
    addItem(product);
    router.push(`/checkout?items=${product._id}`);
  };

  const addToCart = () => {
    if (!user) return router.push(loginHref);
    if (addItem(product)) toast.success("Added to your cart.", { action: { label: "View cart", onClick: () => router.push("/cart") } });
    else toast("Already in your cart.");
  };

  const toggleWishlist = async () => {
    if (!user) return router.push(loginHref);
    setBusy("wishlist");
    try {
      const data = await apiFetch(`/users/me/wishlist/${product._id}`, { method: saved ? "DELETE" : "POST", auth: true });
      setSaved(!saved);
      toast.success(data.message, saved ? undefined : { action: { label: "View wishlist", onClick: () => router.push(`${dashboardPaths[user.role]}/wishlist`) } });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  };

  const toggleCompare = () => {
    const result = compare.toggle(String(product._id));
    if (result === "full") toast.error("You can compare up to 3 products. Remove one first.", { action: { label: "Open compare", onClick: () => router.push("/compare") } });
    else if (result === "added") toast.success("Added to compare.", { action: { label: "Compare now", onClick: () => router.push("/compare") } });
    else toast("Removed from compare.");
  };

  const download = async () => {
    setBusy("download");
    try {
      await downloadProduct(product._id);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="ticks bg-paper-2/60 p-6">
      <dl className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-2">Price</dt>
          <dd className="num text-ink">{formatMoneyExact(product.price)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="text-ink-2">Discount</dt>
          <dd className={cn("num", hasDiscount ? "text-lime" : "text-steel")}>{hasDiscount ? `−${formatMoneyExact(product.price - product.discountPrice)}` : formatMoneyExact(0)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-t border-rule-2 pt-4">
          <dt className="text-ink">You pay</dt>
          <dd className="num text-[2.2rem] leading-none font-extralight text-ink">{formatMoneyExact(final)}</dd>
        </div>
      </dl>

      <div className="mt-6 grid gap-2.5">
        {owned ? (
          <>
            <Button size="lg" onClick={download} disabled={busy === "download"}>
              <Download data-icon="inline-start" /> {busy === "download" ? "Preparing download…" : "Download your file"}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-sm text-lime">
              <Check className="size-4" /> You own this product
            </p>
          </>
        ) : isOwner ? (
          <>
            <Button size="lg" onClick={download} disabled={busy === "download"}>
              <Download data-icon="inline-start" /> Download your file
            </Button>
            <Button variant="outline" render={<Link href={`/dashboard/seller/products/${product._id}/edit`} />}>Edit this product</Button>
            <p className="text-center text-sm text-steel">This is your product, so you cannot buy or review it.</p>
          </>
        ) : isAdmin ? (
          <>
            <Button size="lg" variant="outline" onClick={download} disabled={busy === "download"}>
              <Download data-icon="inline-start" /> {busy === "download" ? "Preparing download…" : "Inspect the file"}
            </Button>
            <p className="text-center text-sm text-steel">Admins manage products and cannot buy them.</p>
          </>
        ) : canBuy ? (
          <>
            <Button size="lg" onClick={buyNow}>Buy now</Button>
            <Button size="lg" variant="outline" onClick={addToCart}>
              {has(String(product._id)) ? <Check data-icon="inline-start" /> : <ShoppingBag data-icon="inline-start" />}
              {has(String(product._id)) ? "In your cart" : "Add to cart"}
            </Button>
          </>
        ) : (
          <p className="text-center text-sm text-steel">This product is not on sale right now.</p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-rule pt-4">
        <Button variant="ghost" onClick={toggleWishlist} disabled={busy === "wishlist" || isOwner || isAdmin} aria-pressed={saved}>
          <Heart data-icon="inline-start" className={cn(saved && "fill-lime text-lime")} /> {saved ? "Saved" : "Wishlist"}
        </Button>
        <Button variant="ghost" onClick={toggleCompare} aria-pressed={compare.has(String(product._id))}>
          <GitCompareArrows data-icon="inline-start" className={cn(compare.has(String(product._id)) && "text-lime")} />
          {compare.has(String(product._id)) ? "Comparing" : "Compare"}
        </Button>
      </div>
      {!user && <p className="mt-3 text-center text-sm text-steel">You will be asked to log in, then brought back here.</p>}
    </div>
  );
};

export default PurchasePanel;
