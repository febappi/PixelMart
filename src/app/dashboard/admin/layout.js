import { requireRole } from "@/lib/session";

// Only admins can open these pages; anyone else goes to /unauthorized
export default async function AdminLayout({ children }) {
  await requireRole("admin", "/dashboard/admin");
  return children;
}
