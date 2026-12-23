"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { clearChat } from "@/components/assistant/open";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { initialsOf } from "@/lib/format";
import { dashboardPaths, roleLabels } from "@/lib/roles";

export const useLogout = () => {
  const router = useRouter();
  return async () => {
    await authClient.signOut();
    clearChat();
    toast.success("You are logged out.");
    router.push("/");
    router.refresh();
  };
};

// The avatar menu in the site header and in every dashboard: who is signed in, profile and log out
const AccountMenu = ({ user, profileHref = "/profile" }) => {
  const logout = useLogout();
  return (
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
        <DropdownMenuItem render={<Link href={dashboardPaths[user.role]} />}>
          <LayoutDashboard /> Dashboard
        </DropdownMenuItem>
        {user.role !== "admin" && (
          <DropdownMenuItem render={<Link href={`${dashboardPaths[user.role]}/wishlist`} />}>
            <Heart /> Wishlist
          </DropdownMenuItem>
        )}
        <DropdownMenuItem render={<Link href={profileHref} />}>
          <UserRound /> Profile
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={logout}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AccountMenu;
