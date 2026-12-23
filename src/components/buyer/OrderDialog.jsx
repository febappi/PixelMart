"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import StatusBadge from "@/components/shared/StatusBadge";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDateTime, formatMoneyExact, orderNumber } from "@/lib/format";
import DownloadButton from "./DownloadButton";

// Admins cannot mark an order paid. This asks Stripe, for buyers who say they paid but see no download.
const RecheckPayment = ({ orderId, onChecked }) => {
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    try {
      toast((await apiFetch(`/orders/${orderId}/recheck`, { method: "POST", auth: true })).message);
      onChecked?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-rule p-4 text-sm">
      <p className="text-ink-2">Buyer says they paid? Stripe has the answer.</p>
      <Button size="sm" variant="outline" onClick={check} disabled={busy}>{busy ? "Asking Stripe…" : "Check with Stripe"}</Button>
    </div>
  );
};

// Order details: items, price breakdown, payment, and downloads once paid
const OrderDialog = ({ order, open, onOpenChange, onDownloaded, onChecked, admin = false }) => {
  if (!order) return null;
  const paid = order.paymentStatus === "paid";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="num">Order {orderNumber(order)}</DialogTitle>
          <DialogDescription>Placed {formatDateTime(order.createdAt)}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <StatusBadge status={order.paymentStatus} />
          <StatusBadge status={order.orderStatus} />
        </div>

        {admin && order.buyerEmail && (
          <p className="text-sm text-ink-2">
            Buyer: <span className="text-ink">{order.buyerName}</span> ({order.buyerEmail})
          </p>
        )}

        <ul className="divide-y divide-rule border-y border-rule">
          {order.items.map((item) => (
            <li key={String(item.productId)} className="flex flex-wrap items-center gap-3 py-3">
              <span className="relative size-12 shrink-0 overflow-hidden rounded-[3px] bg-paper-3">
                {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="48px" className="object-cover" />}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.productId}`} className="block truncate text-ink hover:text-lime">{item.name}</Link>
                <p className="text-sm text-steel">
                  {item.fileType} · by {item.sellerName}
                  {item.downloadCount > 0 && ` · downloaded ${item.downloadCount}×`}
                </p>
                {item.update && (
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-lime">
                    <RefreshCw className="size-3.5" /> Updated {formatDate(item.update.at)}: {item.update.note}
                  </p>
                )}
              </div>
              <span className="num text-ink">{formatMoneyExact(item.listPrice ?? item.price)}</span>
              {paid && !admin && <DownloadButton productId={item.productId} onDone={onDownloaded} />}
            </li>
          ))}
        </ul>

        <dl className="ml-auto w-full max-w-xs space-y-2">
          <div className="flex justify-between"><dt className="text-ink-2">Subtotal</dt><dd className="num">{formatMoneyExact(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt className="text-ink-2">Discount</dt><dd className="num text-lime">−{formatMoneyExact(order.discount)}</dd></div>}
          {order.coupon && <div className="flex justify-between"><dt className="text-ink-2">Coupon <span className="num">{order.coupon.code}</span></dt><dd className="num text-lime">−{formatMoneyExact(order.coupon.amount)}</dd></div>}
          <div className="flex justify-between border-t border-rule pt-2"><dt>Total</dt><dd className="num text-lg">{formatMoneyExact(order.total)}</dd></div>
        </dl>

        {admin && !paid && <RecheckPayment orderId={order._id} onChecked={onChecked} />}

        {order.payment && (
          <div className="rounded-[4px] border border-rule p-4 text-sm">
            <p className="text-ink">Payment</p>
            <dl className="mt-2 grid gap-1.5 text-ink-2 sm:grid-cols-2">
              <div><dt className="inline text-steel">Transaction: </dt><dd className="num inline break-all">{order.payment.transactionId}</dd></div>
              <div><dt className="inline text-steel">Gateway: </dt><dd className="inline">{order.payment.gateway}</dd></div>
              <div><dt className="inline text-steel">Confirmed by: </dt><dd className="inline">{order.payment.validation?.method === "webhook" ? "Stripe webhook" : "Server check"}</dd></div>
              <div><dt className="inline text-steel">Validated: </dt><dd className="inline">{formatDateTime(order.payment.validatedAt)}</dd></div>
            </dl>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default OrderDialog;
