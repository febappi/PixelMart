"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, LogOut, Menu, ShoppingBag, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useCart } from "@/components/providers/CartProvider";
import { authClient } from "@/lib/auth-client";
import { dashboardPaths, roleLabels } from "@/lib/roles";
import { cn } from "@/lib/utils";
import Logo from "./Logo";
import { initialsOf } from "@/lib/format";

const links = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore products" },
  { href: "/become-seller", label: "Become a seller" },
  { href: "/about", label: "About" },
];

const isActive = (pathname, href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

export const useLogout = () => {
  const router = useRouter();
  return async () => {
    await authClient.signOut();
    toast.success("You are logged out.");
    router.push("/");
    router.refresh();
  };
};

const Navbar = ({ user }) => {
  const pathname = usePathname();
  const { count } = useCart();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const dashboardHref = user ? dashboardPaths[user.role] : "/login";

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/90 backdrop-blur-md">
      <nav className="shell flex h-16 items-center gap-6" aria-label="Main">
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

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/cart"
            className="relative inline-flex size-10 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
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
              <Button render={<Link href={dashboardHref} />} variant="outline" className="hidden sm:inline-flex">
                <LayoutDashboard data-icon="inline-start" />
                Dashboard
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger className="rounded-full outline-none" aria-label="Account menu">
                  <Avatar className="size-9 border border-rule-2">
                    <AvatarImage src={user.image || undefined} alt="" />
                    <AvatarFallback className="bg-paper-3 text-sm text-ink">{initialsOf(user.name)}</AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <div className="px-2.5 py-2">
                    <p className="truncate text-[0.95rem] text-ink">{user.name}</p>
                    <p className="truncate text-sm text-steel">{user.email}</p>
                    <p className="mt-1 text-xs text-lime">{roleLabels[user.role]}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href={dashboardHref} />}>
                    <LayoutDashboard /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/profile" />}>
                    <UserRound /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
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
