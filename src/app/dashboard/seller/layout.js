import { requireRole } from "@/lib/session";

// Only sellers can open these pages; anyone else goes to /unauthorized
export default async function SellerLayout({ children }) {
  await requireRole("seller", "/dashboard/seller");
  return children;
}
