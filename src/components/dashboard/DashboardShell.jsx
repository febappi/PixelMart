"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import Logo from "@/components/layout/Logo";
import AccountMenu, { useLogout } from "@/components/layout/AccountMenu";
import InboxBell from "@/components/layout/InboxBell";
import QuickSearch from "@/components/layout/QuickSearch";
import { useInbox } from "@/hooks/useInbox";
import { roleLabels } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { dashboardNav, isNavActive } from "./nav";
import { initialsOf } from "@/lib/format";

const siteLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Explore products" },
];

const NavList = ({ items, badges, pathname, onNavigate }) => (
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
            {badges[item.href] > 0 && (
              <span className="num ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-lime px-1.5 text-[0.7rem] text-lime-ink">
                {badges[item.href]}<span className="sr-only"> need attention</span>
              </span>
            )}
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

const SidebarContent = ({ user, badges, pathname, onNavigate, logout }) => (
  <div className="flex min-h-0 flex-1 flex-col gap-4">
    <ProfileBlock user={user} />
    {/* On short screens only the links scroll, so Log out below them always stays in view */}
    <nav aria-label="Dashboard" className="-mr-2 min-h-0 flex-1 overflow-y-auto pr-2 [scrollbar-color:var(--color-rule-2)_transparent] [scrollbar-width:thin]">
      <NavList items={dashboardNav[user.role]} badges={badges} pathname={pathname} onNavigate={onNavigate} />
    </nav>
    <div className="shrink-0 space-y-1 border-t border-rule pt-3">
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
  const inbox = useInbox();
  const current = dashboardNav[user.role].find((item) => isNavActive(pathname, item));

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-[272px] shrink-0 flex-col border-r border-rule bg-paper px-4 py-5 lg:flex">
        <Logo className="mb-5 shrink-0 px-2" />
        <SidebarContent user={user} badges={inbox.badges} pathname={pathname} logout={logout} />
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
              <SidebarContent user={user} badges={inbox.badges} pathname={pathname} onNavigate={() => setOpen(false)} logout={logout} />
            </SheetContent>
          </Sheet>
          <Logo />
          <span className="ml-auto inline-flex items-center gap-1"><QuickSearch role={user.role} /><InboxBell inbox={inbox} /><AccountMenu user={user} profileHref={`/dashboard/${user.role}/profile`} /></span>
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
            <span className="ml-2 inline-flex items-center gap-2"><QuickSearch role={user.role} /><InboxBell inbox={inbox} /><AccountMenu user={user} profileHref={`/dashboard/${user.role}/profile`} /></span>
          </nav>
        </header>
        <main id="main" className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
};

export default DashboardShell;
