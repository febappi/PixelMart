"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, Menu, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/components/providers/CartProvider";
import { useInbox } from "@/hooks/useInbox";
import { dashboardPaths } from "@/lib/roles";
import { cn } from "@/lib/utils";
import AccountMenu, { useLogout } from "./AccountMenu";
import InboxBell from "./InboxBell";
import Logo from "./Logo";
import QuickSearch from "./QuickSearch";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore products" },
  { href: "/become-seller", label: "Become a seller" },
  { href: "/about", label: "About" },
];

const isActive = (pathname, href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

const Navbar = ({ user }) => {
  const pathname = usePathname();
  const { count } = useCart();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const inbox = useInbox(Boolean(user));
  const dashboardHref = user ? dashboardPaths[user.role] : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-md">
      <nav className="shell flex h-16 items-center gap-2 lg:gap-6" aria-label="Main">
        <Logo />

        <ul className="ml-4 hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[0.95rem] text-ink-2 transition-colors hover:text-ink",
                  isActive(pathname, link.href) && "text-ink bg-paper-2",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-2">
          <QuickSearch role={user?.role} className="max-sm:size-9 max-[359px]:hidden" />
          <Link
            href="/cart"
            className="relative inline-flex size-9 items-center sm:size-10 justify-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <ShoppingBag className="size-5" />
            {count > 0 && (
              <span className="num absolute -top-0.5 -right-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-lime px-1 text-[0.7rem] text-lime-ink">
                {count}
              </span>
            )}
          </Link>

          {user ? (
            <>
              <InboxBell inbox={inbox} />
              <Button render={<Link href={dashboardHref} />} variant="outline" className="hidden sm:inline-flex">
                <LayoutDashboard data-icon="inline-start" />
                Dashboard
              </Button>
              <AccountMenu user={user} />
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button render={<Link href="/login" />} variant="ghost">Log in</Button>
              <Button render={<Link href="/register" />}>Register</Button>
            </div>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] border-rule bg-paper">
              <SheetHeader>
                <SheetTitle className="text-left">
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <ul className="flex flex-col gap-1 px-4">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn("block rounded-[4px] px-3 py-2.5 text-ink-2 hover:bg-paper-2 hover:text-ink", isActive(pathname, link.href) && "bg-paper-2 text-ink")}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-col gap-2 border-t border-rule px-4 pt-4">
                {user ? (
                  <>
                    <Button render={<Link href={dashboardHref} onClick={() => setOpen(false)} />}>Dashboard</Button>
                    <Button variant="outline" onClick={() => { setOpen(false); logout(); }}>Log out</Button>
                  </>
                ) : (
                  <>
                    <Button render={<Link href="/register" onClick={() => setOpen(false)} />}>Register</Button>
                    <Button variant="outline" render={<Link href="/login" onClick={() => setOpen(false)} />}>Log in</Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
