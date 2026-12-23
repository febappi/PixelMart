"use client";

import Link from "next/link";
import { BadgeCheck, Bell, CircleX, Coins, FileBox, RefreshCw, Star, Store } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { apiFetch } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

const icons = { update: RefreshCw, approved: BadgeCheck, rejected: CircleX, sale: Coins, review: Star, product: FileBox, application: Store, verification: BadgeCheck };

// What happened since the last visit. Closing the list marks it as read, so the marks stay while it is open.
const InboxBell = ({ inbox }) => {
  const { items, unread, ready, reload } = inbox;

  const onOpenChange = (open) => {
    if (open || !unread) return;
    apiFetch("/inbox/seen", { method: "POST", auth: true }).then(reload).catch(() => {});
  };

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger
        className="relative inline-flex size-9 items-center sm:size-10 justify-center rounded-full text-ink-2 transition-colors outline-none hover:bg-paper-2 hover:text-ink focus-visible:bg-paper-2"
        aria-label={unread ? `Notifications, ${unread} new` : "Notifications"}
      >
        <Bell className="size-5" />
        {unread > 0 && <span className="num absolute -top-0.5 -right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-lime px-1 text-[0.7rem] text-lime-ink">{unread}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-[70svh] w-[min(23rem,calc(100vw-2rem))] overflow-y-auto">
        <p className="px-2.5 py-2 text-ink">Notifications</p>
        {items.length ? (
          items.map((item) => {
            const Icon = icons[item.kind] || Bell;
            return (
              <DropdownMenuItem key={item.id} render={<Link href={item.href} />} className="items-start gap-3 py-2.5">
                <Icon className={cn("mt-0.5", item.kind === "rejected" ? "text-danger" : item.unread ? "text-lime" : "text-steel")} />
                <span className="min-w-0 flex-1">
                  <span className="block text-ink">{item.title}</span>
                  {item.text && <span className="line-clamp-2 text-sm text-ink-2">{item.text}</span>}
                  <span className="num mt-0.5 block text-xs text-steel">{timeAgo(item.at)}</span>
                </span>
                {item.unread && <span className="mt-1.5 size-2 shrink-0 rounded-[1px] bg-lime" aria-label="New" />}
              </DropdownMenuItem>
            );
          })
        ) : (
          <p className="px-2.5 pt-1 pb-4 text-sm text-steel">{ready ? "Nothing new. Sales, reviews, decisions and product updates show up here." : "Loading…"}</p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default InboxBell;
