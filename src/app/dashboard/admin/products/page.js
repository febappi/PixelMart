import { Suspense } from "react";
import AdminProductsView from "@/components/admin/AdminProductsView";

export const metadata = { title: "Products" };

export default function AdminProductsPage() {
  return (
    <Suspense>
      <AdminProductsView />
    </Suspense>
  );
}
