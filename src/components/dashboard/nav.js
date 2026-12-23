import {
  BadgeCheck,
  BadgeDollarSign,
  ClipboardList,
  CreditCard,
  FileBox,
  Heart,
  LayoutDashboard,
  MessageSquareText,
  PackagePlus,
  Receipt,
  ShoppingBag,
  Store,
  TicketPercent,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";

export const dashboardNav = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/buyer/purchases", label: "My purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/buyer/reviews", label: "My reviews", icon: MessageSquareText },
    { href: "/dashboard/buyer/become-seller", label: "Become a seller", icon: Store },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserRound },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/seller/products/add", label: "Add product", icon: PackagePlus },
    { href: "/dashboard/seller/products", label: "My products", icon: FileBox, exclude: "/dashboard/seller/products/add" },
    { href: "/dashboard/seller/sales", label: "Sales", icon: Receipt },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: Wallet },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquareText },
    { href: "/dashboard/seller/purchases", label: "My purchases", icon: ShoppingBag },
    { href: "/dashboard/seller/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/seller/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Users", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller applications", icon: Store },
    { href: "/dashboard/admin/verifications", label: "Verification", icon: BadgeCheck },
    { href: "/dashboard/admin/products", label: "Products", icon: FileBox },
    { href: "/dashboard/admin/orders", label: "Orders", icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Payments", icon: CreditCard },
    { href: "/dashboard/admin/coupons", label: "Coupons", icon: TicketPercent },
    { href: "/dashboard/admin/reviews", label: "Reviews", icon: MessageSquareText },
    { href: "/dashboard/admin/profile", label: "Profile", icon: UserRound },
  ],
};

export const isNavActive = (pathname, item) => {
  if (item.exclude && pathname.startsWith(item.exclude)) return false;
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
};

export { BadgeDollarSign };
