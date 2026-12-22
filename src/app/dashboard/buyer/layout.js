import { requireRole } from "@/lib/session";

// Only buyers can open these pages; anyone else goes to /unauthorized
export default async function BuyerLayout({ children }) {
  await requireRole("buyer", "/dashboard/buyer");
  return children;
}
