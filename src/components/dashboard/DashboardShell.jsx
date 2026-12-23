"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Logo from "@/components/layout/Logo";
import { useLogout } from "@/components/layout/Navbar";
import { roleLabels } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { dashboardNav, isNavActive } from "./nav";
import { initialsOf } from "@/lib/format";

const siteLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore products" },
];

const NavList = ({ items, pathname, onNavigate }) => (
  <ul className="space-y-1">
    {items.map((item) => {
      const active = isNavActive(pathname, item);
      return (
        <li key={item.href}>
          <Link
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-[0.95rem] transition-colors",
              active ? "bg-paper-3 text-ink" : "text-ink-2 hover:bg-paper-2 hover:text-ink",
            )}
          >
            <item.icon className={cn("size-[18px]", active ? "text-lime" : "text-steel")} aria-hidden="true" />
            {item.label}
          </Link>
        </li>
      );
    })}
  </ul>
);

const ProfileBlock = ({ user }) => (
  <div className="flex items-center gap-3 rounded-[4px] border border-rule p-3">
    <Avatar className="size-10 border border-rule-2">
      <AvatarImage src={user.image || undefined} alt="" />
      <AvatarFallback className="bg-paper-3 text-sm">{initialsOf(user.name)}</AvatarFallback>
    </Avatar>
    <div className="min-w-0">
      <p className="truncate text-[0.95rem] text-ink">{user.name}</p>
      <p className="truncate text-xs text-steel">{user.email}</p>
      <p className="mt-0.5 text-xs text-lime">{roleLabels[user.role]}</p>
    </div>
  </div>
);

const SidebarContent = ({ user, pathname, onNavigate, logout }) => (
  <div className="flex h-full flex-col gap-6">
    <ProfileBlock user={user} />
    <nav aria-label="Dashboard" className="flex-1">
      <NavList items={dashboardNav[user.role]} pathname={pathname} onNavigate={onNavigate} />
    </nav>
    <div className="space-y-1 border-t border-rule pt-4">
      <Link href="/products" className="flex items-center gap-3 rounded-[4px] px-3 py-2.5 text-ink-2 hover:bg-paper-2 hover:text-ink">
        <ExternalLink className="size-[18px] text-steel" /> Browse marketplace
      </Link>
      <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-[4px] px-3 py-2.5 text-ink-2 hover:bg-paper-2 hover:text-ink">
        <LogOut className="size-[18px] text-steel" /> Log out
      </button>
    </div>
  </div>
);

// Full-width dashboard: sidebar with the profile block and role menu, top bar with the current page,
// and a sheet menu on small screens
const DashboardShell = ({ user, children }) => {
  const pathname = usePathname();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const current = dashboardNav[user.role].find((item) => isNavActive(pathname, item));

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-[272px] shrink-0 flex-col border-r border-rule bg-paper px-4 py-5 lg:flex">
        <Logo className="mb-6 px-2" />
        <SidebarContent user={user} pathname={pathname} logout={logout} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-rule bg-paper/90 px-4 backdrop-blur-md lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open dashboard menu" />}>
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-[290px] border-rule bg-paper px-4 py-5">
              <SheetHeader className="p-0 pb-4">
                <SheetTitle><Logo /></SheetTitle>
              </SheetHeader>
              <SidebarContent user={user} pathname={pathname} onNavigate={() => setOpen(false)} logout={logout} />
            </SheetContent>
          </Sheet>
          <Logo />
        </header>
        <header className="sticky top-0 z-30 hidden h-16 items-center justify-between gap-6 border-b border-rule bg-paper/90 px-10 backdrop-blur-md lg:flex">
          <p className="truncate text-sm text-steel">
            {roleLabels[user.role]} dashboard <span aria-hidden="true">/</span> <span className="text-ink">{current?.label || "Overview"}</span>
          </p>
          <nav aria-label="Site" className="flex items-center gap-1">
            {siteLinks.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-full px-3 py-1.5 text-[0.95rem] text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink">
                {link.label}
              </Link>
            ))}
            <Link href={`/dashboard/${user.role}/profile`} aria-label="Your profile" className="ml-2 rounded-full">
              <Avatar className="size-9 border border-rule-2">
                <AvatarImage src={user.image || undefined} alt="" />
                <AvatarFallback className="bg-paper-3 text-xs">{initialsOf(user.name)}</AvatarFallback>
              </Avatar>
            </Link>
          </nav>
        </header>
        <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
};

export default DashboardShell;
